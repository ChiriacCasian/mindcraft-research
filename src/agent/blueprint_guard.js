// Research condition (environment change; off by default): settings.protect_correct_blocks = true.
//
// In a construction task, no agent can remove a block that matches the blueprint at its position. Every way an agent
// can break a block is covered:
//   - bot.dig refuses with an error. Every dig goes through it: skills, !collectBlocks, model-written code (!newAction)
//     and the pathfinder clearing its way (which then resets and plans another path).
//   - The pathfinder treats such blocks as unbreakable, so paths go around them and !collectBlocks does not pick them.
//   - skills.breakBlockAt (also used by placeBlock to clear a cell) refuses with a message before trying.
//   - World-editing chat commands (/setblock, /fill, /clone) are refused when they would change such a block, whoever
//     sends them. Commands that touch none pass, so the task's own setup (clearing the build area) is unaffected.
// A block is also protected when removing it would remove a matching block with it: the other half of a door or bed, a
// block resting on it that needs support (a torch, the lower half of a door, sand, ...), or a block attached to its side
// (a wall torch, ladder, ...).
//
// Nothing else changes: prompts and command descriptions are the same as without the setting. Agents learn the rule only
// from the refusals. Each refusal is logged as `Block refused: {...}` (not "Block event", so block counts are unchanged).

import Vec3 from 'vec3';
import pf from 'mineflayer-pathfinder';
import settings from './settings.js';
import { blockMatches } from './tasks/construction_tasks.js';
import { blueprintLookup } from './research_log.js';

const DIRS = { north: [0, 0, -1], south: [0, 0, 1], east: [1, 0, 0], west: [-1, 0, 0] };
// Blocks that break or fall when the block under them is removed.
const NEEDS_FLOOR = /(^|_)(torch|carpet|pressure_plate|rail|sapling|banner|sign|candle)$|concrete_powder$|^(sand|red_sand|suspicious_sand|gravel|suspicious_gravel|snow|cake|anvil|chipped_anvil|damaged_anvil|dragon_egg|redstone_wire|repeater|comparator|lily_pad|dandelion|poppy|blue_orchid|allium|azure_bluet|red_tulip|orange_tulip|white_tulip|pink_tulip|oxeye_daisy|cornflower|lily_of_the_valley|wither_rose|torchflower|sunflower|lilac|rose_bush|peony|short_grass|tall_grass|fern|large_fern|dead_bush|sugar_cane|cactus|bamboo|wheat|carrots|potatoes|beetroots|flower_pot|scaffolding)$/;
const WALL_ATTACHED = /wall_|^ladder$|^tripwire_hook$/;
const FACE_ATTACHED = /_button$|^lever$/;
const GRAVITY = /^(sand|red_sand|suspicious_sand|gravel|suspicious_gravel|anvil|chipped_anvil|damaged_anvil|dragon_egg)$|concrete_powder$/;

export function attachBlueprintGuard(agent) {
    if (!settings.protect_correct_blocks) return;
    const bot = agent.bot;
    if (!bot || bot._blueprintGuard) return;
    const lookup = blueprintLookup(agent);
    if (!lookup) return; // not a construction task

    const floor = (p) => ({ x: Math.floor(p.x), y: Math.floor(p.y), z: Math.floor(p.z) });
    const blockAt = (x, y, z) => bot.blockAt(new Vec3(x, y, z));
    const props = (b) => { try { return b.getProperties?.() || {}; } catch { return {}; } };

    // The matching blueprint block at a position, or null.
    const matchAt = (x, y, z) => {
        const bp = lookup({ x, y, z });
        if (!bp) return null;
        const b = blockAt(x, y, z);
        return b && blockMatches(b.name, bp.expected) ? { x, y, z, block: b.name, level: bp.level } : null;
    };

    // Positions whose blocks go when the block at p is removed.
    const dependents = (p, b) => {
        const out = [];
        const pr = props(b);
        if (b.name.endsWith('_door')) out.push({ x: p.x, y: p.y + (pr.half === 'upper' ? -1 : 1), z: p.z });
        if (b.name.endsWith('_bed') && DIRS[pr.facing]) {
            const [dx, , dz] = DIRS[pr.facing], s = pr.part === 'head' ? -1 : 1;
            out.push({ x: p.x + s * dx, y: p.y, z: p.z + s * dz });
        }
        const above = blockAt(p.x, p.y + 1, p.z);
        if (above) {
            const a = props(above);
            const restsOnIt = (above.name.endsWith('_door') && a.half === 'lower')
                || (FACE_ATTACHED.test(above.name) && a.face === 'floor')
                || (NEEDS_FLOOR.test(above.name) && !WALL_ATTACHED.test(above.name));
            if (restsOnIt) out.push({ x: p.x, y: p.y + 1, z: p.z });
        }
        const below = blockAt(p.x, p.y - 1, p.z);
        if (below) {
            const bl = props(below);
            if ((FACE_ATTACHED.test(below.name) && bl.face === 'ceiling') || (below.name.endsWith('lantern') && bl.hanging === true))
                out.push({ x: p.x, y: p.y - 1, z: p.z });
        }
        for (const [facing, [dx, , dz]] of Object.entries(DIRS)) {
            const n = blockAt(p.x + dx, p.y, p.z + dz);
            if (!n) continue;
            const np = props(n);
            const onWall = WALL_ATTACHED.test(n.name) || (FACE_ATTACHED.test(n.name) && np.face === 'wall');
            // a wall-attached block faces away from the block it hangs on
            if (onWall && np.facing === facing) out.push({ x: p.x + dx, y: p.y, z: p.z + dz });
        }
        return out;
    };

    // What removing this block would remove that matches the blueprint: the block itself, or a block that goes with it.
    const protectedBy = (block) => {
        if (!block?.position || !block.name || block.name === 'air') return null;
        const p = floor(block.position);
        const self = matchAt(p.x, p.y, p.z);
        if (self) return { ...self, dependent: false };
        // blocks that go with it, and blocks that go with those (a column of sand, a torch on sand)
        const seen = new Set([`${p.x},${p.y},${p.z}`]);
        const queue = [[p, block]];
        while (queue.length && seen.size < 64) {
            const [q, qb] = queue.shift();
            for (const d of dependents(q, qb)) {
                const key = `${d.x},${d.y},${d.z}`;
                if (seen.has(key)) continue;
                seen.add(key);
                const m = matchAt(d.x, d.y, d.z);
                if (m) return { ...m, dependent: true };
                const db = blockAt(d.x, d.y, d.z);
                if (db && (GRAVITY.test(db.name) || db.name.endsWith('_door') || db.name.endsWith('_bed'))) queue.push([d, db]);
            }
        }
        return null;
    };

    const describe = (block, hit) => {
        const p = floor(block.position);
        return hit.dependent
            ? `Cannot break ${block.name} at (${p.x}, ${p.y}, ${p.z}): the ${hit.block} at (${hit.x}, ${hit.y}, ${hit.z}) matches the blueprint and would be removed with it. Blocks that match the blueprint cannot be removed.`
            : `Cannot break ${block.name} at (${p.x}, ${p.y}, ${p.z}): it matches the blueprint, and blocks that match the blueprint cannot be removed.`;
    };

    const record = (via, block, hit) => {
        try {
            const p = block?.position ? floor(block.position) : {};
            console.log('Block refused: ' + JSON.stringify({ via, ...p, block: block?.name, level: hit?.level,
                ...(hit?.dependent ? { protects: { x: hit.x, y: hit.y, z: hit.z, block: hit.block } } : {}) }));
        } catch { /* logging only */ }
    };

    bot._blueprintGuard = { protectedBy, describe, record };

    // 1. bot.dig: the one call every dig goes through.
    const dig = bot.dig.bind(bot);
    bot.dig = async (block, ...rest) => {
        const hit = protectedBy(block);
        if (hit) {
            record('dig', block, hit);
            throw new Error(describe(block, hit));
        }
        return dig(block, ...rest);
    };

    // 2. Pathfinder: protected blocks count as unbreakable (safeToBreak needs exclusionBreak < 100). The patch is on the
    // shared Movements class, so it covers every Movements object, including ones created later; it checks the bot.
    const proto = pf.Movements.prototype;
    if (!proto._blueprintGuardPatched) {
        const exclusionBreak = proto.exclusionBreak;
        proto.exclusionBreak = function (block) {
            if (this.bot?._blueprintGuard?.protectedBy(block)) return 100;
            return exclusionBreak.call(this, block);
        };
        proto._blueprintGuardPatched = true;
    }

    // 3. World-editing chat commands (/setblock, /fill, /clone) that would change a matching block, whoever sends them
    // (cheat mode, model-written code). Commands that touch no matching block pass, so the task's own setup (clearing the
    // build area of a fresh world) runs as before. A command whose region can't be read is refused.
    const chat = bot.chat.bind(bot);
    bot.chat = (message, ...rest) => {
        const hit = typeof message === 'string' ? worldEditHit(message) : null;
        if (hit) {
            const cmd = message.trim().slice(0, 60);
            const msg = hit.unreadable
                ? `Cannot run "${cmd}": its target could not be checked, and blocks that match the blueprint cannot be removed.`
                : `Cannot run "${cmd}": it would remove the ${hit.block} at (${hit.x}, ${hit.y}, ${hit.z}), which matches the blueprint. Blocks that match the blueprint cannot be removed.`;
            try { console.log('Block refused: ' + JSON.stringify({ via: 'chat', command: message.trim().slice(0, 120), ...(hit.unreadable ? {} : { x: hit.x, y: hit.y, z: hit.z, block: hit.block }) })); } catch { /* logging only */ }
            if (typeof bot.output === 'string') bot.output += msg + '\n';
            return;
        }
        return chat(message, ...rest);
    };

    // The matching block a world-edit command would change, { unreadable: true } if its region can't be read, else null.
    const levels = agent.task.blueprint.data.levels;
    const bbox = levels.reduce((b, l) => {
        const [x, y, z] = l.coordinates, depth = l.placement.length, width = Math.max(...l.placement.map(r => r.length));
        return { x0: Math.min(b.x0, x), x1: Math.max(b.x1, x + width - 1), y0: Math.min(b.y0, y), y1: Math.max(b.y1, y),
                 z0: Math.min(b.z0, z), z1: Math.max(b.z1, z + depth - 1) };
    }, { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, z0: Infinity, z1: -Infinity });
    // one block of margin: a block just outside the blueprint can carry a matching block (a torch, a door)
    for (const k of ['x0', 'y0', 'z0']) bbox[k] -= 1;
    for (const k of ['x1', 'y1', 'z1']) bbox[k] += 1;
    function worldEditHit(message) {
        const m = /^\s*\/(setblock|fill|clone)\s+(.*)$/i.exec(message);
        if (!m) return null;
        const args = m[2].trim().split(/\s+/);
        const pos = bot.entity?.position;
        const coord = (s, axis) => {
            if (s === undefined || s.startsWith('^')) return NaN;
            if (s.startsWith('~')) return pos ? Math.floor(pos[axis] + (s.length > 1 ? Number(s.slice(1)) : 0)) : NaN;
            return Math.floor(Number(s));
        };
        const point = (i) => [coord(args[i], 'x'), coord(args[i + 1], 'y'), coord(args[i + 2], 'z')];
        const regions = [];
        const cmd = m[1].toLowerCase();
        if (cmd === 'setblock') { const p = point(0); regions.push([p, p]); }
        else if (cmd === 'fill') regions.push([point(0), point(3)]);
        else { // clone: the destination changes; with "move" the source is cleared too, so check both
            const a = point(0), b = point(3), d = point(6);
            regions.push([a, b], [d, [d[0] + Math.abs(b[0] - a[0]), d[1] + Math.abs(b[1] - a[1]), d[2] + Math.abs(b[2] - a[2])]]);
        }
        for (const [a, b] of regions) {
            if ([...a, ...b].some(v => !Number.isFinite(v))) return { unreadable: true };
            const x0 = Math.max(Math.min(a[0], b[0]), bbox.x0), x1 = Math.min(Math.max(a[0], b[0]), bbox.x1);
            const y0 = Math.max(Math.min(a[1], b[1]), bbox.y0), y1 = Math.min(Math.max(a[1], b[1]), bbox.y1);
            const z0 = Math.max(Math.min(a[2], b[2]), bbox.z0), z1 = Math.min(Math.max(a[2], b[2]), bbox.z1);
            for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
                const b = blockAt(x, y, z);
                const hit = b && b.name !== 'air' ? protectedBy({ ...b, position: new Vec3(x, y, z) }) : null;
                if (hit) return hit;
            }
        }
        return null;
    }
    console.log('Blueprint guard on: blocks that match the blueprint cannot be removed.');
}

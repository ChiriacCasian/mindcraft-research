// Research instrumentation: one-line, machine-readable records of what this agent changes in the world.
// Logging only: nothing here changes what the agent does or sees.
//
//   Block event: {"op":"place","x":..,"y":..,"z":..,"block":"oak_planks","level":2,"expected":"oak_planks","correct":true}
//   Block event: {"op":"break","x":..,"y":..,"z":..,"block":"oak_planks","level":2,"expected":"oak_planks","was_correct":true}
//       Construction tasks only, for blocks this agent places or breaks inside the blueprint (one record per block, so
//       every block is attributed to exactly one agent). place: correct = the block now matches the blueprint.
//       break: was_correct = the agent removed a block that matched the blueprint (destructive).
//   Inventory: {"now":{...}}                       full inventory when the agent spawns
//   Inventory: {"change":{"potato":-1,"baked_potato":1},"now":{...}}   after each change (2 s debounce)
//   Position: {"x":..,"y":..,"z":..}                every 10 s when the agent has moved
//   Container: {"op":"open","block":"furnace",...,"items":{...}}   furnace/smoker/chest contents when opened and closed

import { blockMatches } from './tasks/construction_tasks.js';

const INVENTORY_DEBOUNCE_MS = 2000;

export function attachResearchLog(agent) {
    const bot = agent.bot;
    if (!bot || bot._researchLogAttached) return;
    bot._researchLogAttached = true;
    try { attachBlockLog(agent); } catch (err) { console.warn('research log (blocks) not attached:', err?.message || err); }
    try { attachInventoryLog(bot); } catch (err) { console.warn('research log (inventory) not attached:', err?.message || err); }
    try { attachPositionLog(bot); } catch (err) { console.warn('research log (position) not attached:', err?.message || err); }
    try { attachContainerLog(bot); } catch (err) { console.warn('research log (containers) not attached:', err?.message || err); }
}

// Position: {"x":..,"y":..,"z":..}   every 10 s while the agent has moved at least 1 block since the last record
// (where each agent was over time: crowding, idling, distance from the build or a teammate).
const POSITION_EVERY_MS = 10000;
function attachPositionLog(bot) {
    let last = null;
    const timer = setInterval(() => {
        const p = bot.entity?.position;
        if (!p) return;
        if (last && last.distanceTo(p) < 1) return;
        last = p.clone();
        console.log('Position: ' + JSON.stringify({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10, z: Math.round(p.z * 10) / 10 }));
    }, POSITION_EVERY_MS);
    bot.once('end', () => clearInterval(timer));
}

// Container: {"op":"open"|"close","block":"furnace","x":..,"y":..,"z":..,"items":{"coal":64,...}}
// Contents of a furnace, smoker, blast furnace or chest when this agent opens and closes it (its own inventory part
// of the window is not included).
function attachContainerLog(bot) {
    const KINDS = /furnace|smoker|chest|barrel|shulker/;
    bot.on('windowOpen', (window) => {
        try {
            const type = String(window.type || '');
            if (!KINDS.test(type)) return;
            const block = bot.blockAtCursor?.(5) || null;
            const where = block && KINDS.test(block.name) ? { block: block.name, x: block.position.x, y: block.position.y, z: block.position.z } : { block: type.replace('minecraft:', '') };
            const contents = () => {
                const c = {};
                for (const it of window.containerItems?.() || []) if (it) c[it.name] = (c[it.name] || 0) + it.count;
                return c;
            };
            console.log('Container: ' + JSON.stringify({ op: 'open', ...where, items: contents() }));
            // bot 'windowClose' covers the bot closing it and the server closing it (window 'close' only the first)
            const onClose = (w) => {
                if (w !== window) return;
                bot.removeListener('windowClose', onClose);
                try { console.log('Container: ' + JSON.stringify({ op: 'close', ...where, items: contents() })); } catch { /* logging only */ }
            };
            bot.on('windowClose', onClose);
        } catch { /* logging must never break a window */ }
    });
}

// Expected block at a world position, from the task's blueprint: { level, expected } or null outside the blueprint.
// Also used by blueprint_guard.js (settings.protect_correct_blocks).
export function blueprintLookup(agent) {
    const levels = agent.task?.blueprint?.data?.levels;
    if (!Array.isArray(levels) || !levels.length) return null;
    const byY = new Map(levels.map(l => [l.coordinates[1], l]));
    return (pos) => {
        const l = byY.get(pos.y);
        if (!l) return null;
        const row = l.placement[pos.z - l.coordinates[2]];
        const expected = row ? row[pos.x - l.coordinates[0]] : undefined;
        return expected === undefined ? null : { level: l.level, expected };
    };
}

function attachBlockLog(agent) {
    const bot = agent.bot;
    const lookup = blueprintLookup(agent);
    if (!lookup) return; // not a construction task
    const log = (rec) => console.log('Block event: ' + JSON.stringify(rec));
    const at = (p) => ({ x: Math.floor(p.x), y: Math.floor(p.y), z: Math.floor(p.z) });

    // Breaking: every dig (skills, !collectBlocks, pathfinder clearing its way, model-written code) goes through
    // bot.dig(block). The block is read before digging ('diggingCompleted' only reports the air left behind).
    const dig = bot.dig?.bind(bot);
    if (dig) bot.dig = async (block, ...rest) => {
        const name = block?.name, pos = block?.position ? at(block.position) : null;
        const result = await dig(block, ...rest);
        try {
            const bp = pos && lookup(pos);
            if (bp) log({ op: 'break', ...pos, block: name, level: bp.level, expected: bp.expected, was_correct: blockMatches(name, bp.expected) });
        } catch { /* logging must never break digging */ }
        return result;
    };

    // Placing: every placement (skills, model-written code) goes through bot.placeBlock(reference, face).
    const placeBlock = bot.placeBlock?.bind(bot);
    if (!placeBlock) return;
    bot.placeBlock = async (referenceBlock, faceVector, ...rest) => {
        const result = await placeBlock(referenceBlock, faceVector, ...rest);
        try {
            const pos = at(referenceBlock.position.plus(faceVector)), bp = lookup(pos);
            if (bp) {
                const name = bot.blockAt(referenceBlock.position.plus(faceVector))?.name ?? 'unknown';
                log({ op: 'place', ...pos, block: name, level: bp.level, expected: bp.expected, correct: blockMatches(name, bp.expected) });
            }
        } catch { /* logging must never break a placement */ }
        return result;
    };
}

function attachInventoryLog(bot) {
    const counts = () => {
        const c = {};
        for (const it of bot.inventory.items()) c[it.name] = (c[it.name] || 0) + it.count;
        return c;
    };
    let last = counts();
    console.log('Inventory: ' + JSON.stringify({ now: last }));
    let timer = null;
    bot.inventory.on('updateSlot', () => {
        if (timer) return;
        timer = setTimeout(() => {
            timer = null;
            const now = counts(), change = {};
            for (const k of new Set([...Object.keys(last), ...Object.keys(now)])) {
                const d = (now[k] || 0) - (last[k] || 0);
                if (d) change[k] = d;
            }
            if (Object.keys(change).length) console.log('Inventory: ' + JSON.stringify({ change, now }));
            last = now;
        }, INVENTORY_DEBOUNCE_MS);
    });
}

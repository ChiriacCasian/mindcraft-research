import '../utils/log_prefix.js'; // must stay first: timestamps + agent name on every log line
import { Agent } from '../agent/agent.js';
import { serverProxy } from '../agent/mindserver_proxy.js';
import yargs from 'yargs';

const args = process.argv.slice(2);
if (args.length < 1) {
    console.log('Usage: node init_agent.js -n <agent_name> -p <port> -l <load_memory> -m <init_message> -c <count_id>');
    process.exit(1);
}

const argv = yargs(args)
    .option('name', {
        alias: 'n',
        type: 'string',
        description: 'name of agent'
    })
    .option('load_memory', {
        alias: 'l',
        type: 'boolean',
        description: 'load agent memory from file on startup'
    })
    .option('init_message', {
        alias: 'm',
        type: 'string',
        description: 'automatically prompt the agent on startup'
    })
    .option('count_id', {
        alias: 'c',
        type: 'number',
        default: 0,
        description: 'identifying count for multi-agent scenarios',
    })
    .option('port', {
        alias: 'p',
        type: 'number',
        description: 'port of mindserver'
    })
    .argv;

// Research fix: a promise rejection nobody handles, typically model-written !newAction code that calls an async skill
// or bot method without await, used to crash the whole agent process (Node's default), restarting the agent and
// losing what it was doing. Once the agent is running, log it and put it in the agent's history instead, like any
// other error from its code. Before that (startup), keep the old behaviour: exit so the agent is restarted.
let runningAgent = null;
process.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection:', reason?.stack || reason);
    if (!runningAgent?.history) process.exit(1);
    const msg = String(reason?.message || reason).replace(/\s+/g, ' ').slice(0, 400);
    runningAgent.history.add('system', `An async call that was not awaited failed: ${msg}`);
});

(async () => {
    try {
        console.log('Connecting to MindServer');
        await serverProxy.connect(argv.name, argv.port);
        console.log('Starting agent');
        const agent = new Agent();
        runningAgent = agent;
        serverProxy.setAgent(agent);
        await agent.start(argv.load_memory, argv.init_message, argv.count_id);
    } catch (error) {
        console.error('Failed to start agent process:');
        console.error(error.message);
        console.error(error.stack);
        process.exit(1);
    }
})();

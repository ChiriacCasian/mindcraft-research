// Research instrumentation: which kind of model call is running (conversation, coding, memory, ...), so the per-call
// records in bots/<agent>/token_usage.jsonl can say what each call was for. AsyncLocalStorage keeps it correct when
// calls of different kinds overlap.
import { AsyncLocalStorage } from 'async_hooks';

const store = new AsyncLocalStorage();
export const withCallKind = (kind, fn) => store.run(kind, fn);
export const callKind = () => store.getStore() ?? null;

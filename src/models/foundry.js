import { callKind } from '../utils/usage_context.js';
import AnthropicFoundry from '@anthropic-ai/foundry-sdk';
import OpenAIApi from 'openai';
import { DefaultAzureCredential, getBearerTokenProvider } from '@azure/identity';
import { strictFormat } from '../utils/text.js';
import { appendFileSync, writeFileSync } from 'fs';
import { AsyncLocalStorage } from 'async_hooks';

// Research fix (rate limits, 2026-12-02): on a 429 Azure sends "retry-after-ms: ~2000" while the token window only
// resets after up to 60 s ("x-ratelimit-reset-tokens"). The SDK honours the short hint, so its 8 retries ran out in
// ~20 s and the agent's turn failed ("My brain disconnected, try again."; 68 calls in the 6-agent DeepSeek flower
// run). A rate-limited call is now retried for up to RATE_LIMIT_BUDGET_MS, waiting what Azure asks for each time
// (plus jitter, so an agent team does not retry in lockstep). The time spent waiting is recorded per call in
// token_usage.jsonl (ratelimit_wait_ms, ratelimit_retries), so the dashboard can show how much of a run went to it.
const RATE_LIMIT_BUDGET_MS = 120000;
const rateLimitStore = new AsyncLocalStorage(); // per model call: { wait_ms, retries }
function rateLimitWaitMs(headers) {
    const ms = Number(headers.get('retry-after-ms')) || Number(headers.get('retry-after')) * 1000 || 2000;
    return Math.min(30000, Math.max(1000, ms)) + Math.floor(Math.random() * 1000);
}

// Microsoft Foundry models with Microsoft Entra ID auth (no API keys).
// Credentials come from DefaultAzureCredential: `az login`, env service principal,
// managed identity, etc.
//
// Profile model object:
//   { "api": "foundry", "model": "<deployment name>",
//     "params": { "family": "anthropic" | "openai",
//                 "resource": "<foundry resource name>",      // or "endpoint": full base URL
//                 "scope": "<optional Entra scope override>",
//                 ...any request params (max_tokens, output_config, temperature, ...) } }
//
// family "anthropic": Claude deployments, via /anthropic/v1/messages.
// family "openai":    everything else (GPT/o-series, DeepSeek, Llama, Grok, Mistral, ...),
//                     via the OpenAI-compatible /openai/v1/chat/completions endpoint.

const DEFAULT_SCOPES = {
    anthropic: 'https://ai.azure.com/.default',
    openai: 'https://cognitiveservices.azure.com/.default',
};

let credential = null;
const tokenProviders = {};
function tokenProviderFor(scope) {
    if (!credential) credential = new DefaultAzureCredential();
    if (!tokenProviders[scope]) tokenProviders[scope] = getBearerTokenProvider(credential, scope);
    return tokenProviders[scope];
}

export class Foundry {
    static prefix = 'foundry';
    constructor(model_name, url, params) {
        this.model_name = model_name;
        const { family, resource, endpoint, scope, ...requestParams } = params || {};
        this.params = requestParams;
        // Without a deployment this instance is only the embedding fallback; embed() throws
        // and mindcraft falls back to word-overlap example selection.
        if (!model_name) return;

        this.family = family || (model_name.includes('claude') ? 'anthropic' : 'openai');
        if (!DEFAULT_SCOPES[this.family])
            throw new Error(`foundry: unknown family "${this.family}" (use "anthropic" or "openai")`);
        const base = (endpoint || url || '').replace(/\/+$/, '');
        if (!resource && !base)
            throw new Error('foundry: set params.resource (resource name) or params.endpoint (base URL)');
        const getToken = tokenProviderFor(scope || DEFAULT_SCOPES[this.family]);

        if (this.family === 'anthropic') {
            this.client = new AnthropicFoundry({
                ...(base ? { baseURL: base } : { resource }),
                azureADTokenProvider: getToken,
                maxRetries: 8, // 429s back off (honouring retry-after) instead of failing the agent's turn
            });
        } else {
            // Inject a fresh Entra token per request; the provider caches and refreshes it.
            const authedFetch = async (input, init = {}) => {
                const headers = new Headers(init.headers || {});
                headers.set('Authorization', `Bearer ${await getToken()}`);
                headers.delete('api-key');
                // The openai SDK sets content-length itself; inside the agent process (some mindcraft
                // dependency changes how it is computed) undici rejects it as invalid ("fetch failed").
                // fetch computes the correct value, so drop it.
                headers.delete('content-length');
                // the budget covers the whole model call: the SDK calls this again for each of its own retries
                const rl = rateLimitStore.getStore() || { wait_ms: 0, retries: 0 };
                rl.started ??= Date.now();
                let res = await fetch(input, { ...init, headers });
                while (res.status === 429) {
                    const wait = rateLimitWaitMs(res.headers);
                    if (Date.now() - rl.started + wait > RATE_LIMIT_BUDGET_MS) break; // give up: the SDK's own retries follow
                    try { await res.body?.cancel(); } catch {}
                    await new Promise(r => setTimeout(r, wait));
                    rl.wait_ms += wait; rl.retries++;
                    headers.set('Authorization', `Bearer ${await getToken()}`);
                    res = await fetch(input, { ...init, headers });
                }
                // Keep the error body: the SDK can't always parse Azure's error responses
                // (e.g. content-filter blocks show up as "400 status code (no body)").
                if (!res.ok) { try { this.lastHttpError = `${res.status} ${(await res.clone().text()).slice(0, 600)}`; } catch {} }
                return res;
            };
            this.client = new OpenAIApi({
                baseURL: base ? `${base}` : `https://${resource}.services.ai.azure.com/openai/v1`,
                apiKey: 'entra-id', // placeholder; real token is set in authedFetch
                fetch: authedFetch,
                maxRetries: 8, // 429s back off (honouring retry-after) instead of failing the agent's turn
            });
        }
    }

    logUsage(entry) {
        if (!this.usage_log) return;
        try {
            appendFileSync(this.usage_log, JSON.stringify({
                ts: new Date().toISOString(),
                provider: 'foundry',
                family: this.family,
                model: this.model_name,
                kind: callKind(),
                ...entry,
            }) + '\n');
        } catch (e) { console.warn('token usage log failed:', e.message); }
    }

    async sendRequest(turns, systemMessage, attempt = 0) {
        if (!this.client) throw new Error('foundry: no deployment configured for this model');
        this.lastHttpError = null;
        const rl = { wait_ms: 0, retries: 0 }; // rate-limit waits of this call (see RATE_LIMIT_BUDGET_MS)
        const rlFields = () => rl.retries ? { ratelimit_wait_ms: rl.wait_ms, ratelimit_retries: rl.retries } : {};
        try {
            console.log(`Awaiting foundry (${this.family}) response from ${this.model_name}...`);
            const started = Date.now();
            const res = this.family === 'anthropic'
                ? await this.sendAnthropic(turns, systemMessage, started)
                : await rateLimitStore.run(rl, () => this.sendOpenAI(turns, systemMessage, started));
            console.log('Received.');
            return res;
        } catch (err) {
            let msg = String(err?.message || err);
            if (/no body/.test(msg) && this.lastHttpError) msg = this.lastHttpError;
            let label = /blocked by label '([^']+)'/.exec(msg)?.[1] || null;
            if (!label && this.lastHttpError && /content_filter|content management/.test(this.lastHttpError + msg)) {
                try {
                    const body = JSON.parse(this.lastHttpError.replace(/^\d+ /, ''));
                    const cats = body?.error?.innererror?.content_filter_result || {};
                    label = Object.entries(cats).filter(([, v]) => v?.filtered || (v?.detected && v?.filtered !== false)).map(([k, v]) => k + (v.severity ? ':' + v.severity : '')).join(',') || 'content_filter';
                } catch { label = 'content_filter'; }
            }
            if (label) msg = `content filter (${label}): ` + msg;
            // Azure's jailbreak shield is intermittent on mindcraft's own prompts: retry a couple of
            // times, then return an empty turn rather than injecting an error string into the conversation.
            const saveFailed = () => {
                if (!this.usage_log || !this.lastRequest) return;
                const rec = { ts: new Date().toISOString(), error: msg, status: err?.status ?? null,
                              http_body: this.lastHttpError, sdk_body: err?.error ?? null, request: this.lastRequest };
                // Research log cleanup: the full request (whole context, ~25 KB each) is kept only for the latest failure;
                // the history of failures keeps its shape (message count and sizes) and the end of the last message.
                const r = this.lastRequest, msgs = Array.isArray(r.messages) ? r.messages : [];
                const text = c => typeof c === 'string' ? c : JSON.stringify(c ?? '');
                const brief = { ...rec, request: { model: r.model, system_chars: text(r.system).length, messages: msgs.length,
                    message_chars: msgs.reduce((n, m) => n + text(m.content).length, 0),
                    last_role: msgs.at(-1)?.role ?? null, last_tail: text(msgs.at(-1)?.content).slice(-500) } };
                try {
                    writeFileSync(this.usage_log.replace('token_usage.jsonl', 'last_failed_request.json'), JSON.stringify(rec, null, 1));
                    appendFileSync(this.usage_log.replace('token_usage.jsonl', 'failed_requests.jsonl'), JSON.stringify(brief) + '\n');
                } catch {}
            };
            if (label) {
                console.warn(`foundry request blocked (attempt ${attempt + 1}/4): ${msg.slice(0, 160)}`);
                this.logUsage({ error: msg.slice(0, 500), status: err?.status ?? null, content_filter: label, attempt });
                saveFailed();
                if (attempt < 3) { await new Promise(r => setTimeout(r, 1500)); return await this.sendRequest(turns, systemMessage, attempt + 1); }
                return '';
            }
            if (/context|too long|maximum.*tokens/i.test(msg) && turns.length > 1) {
                console.log('Context length exceeded, trying again with shorter context.');
                return await this.sendRequest(turns.slice(1), systemMessage);
            }
            console.error('foundry request failed:', msg);
            this.logUsage({ error: msg.slice(0, 500), status: err?.status ?? null, ...rlFields() });
            saveFailed(); // keep the failed request for debugging provider-side rejections
            // Research fix: used to return 'My brain disconnected, try again.', which the agent then said to its
            // teammates as its own words. A failed call is now an empty response (no message is sent).
            return '';
        }
    }

    async sendAnthropic(turns, systemMessage, started) {
        const params = { max_tokens: 4096, ...this.params };
        this.lastRequest = { model: this.model_name, system: systemMessage, messages: strictFormat(turns), ...params };
        const resp = await this.client.messages.create(this.lastRequest);
        const u = resp.usage || {};
        this.logUsage({
            latency_ms: Date.now() - started,
            request_id: resp._request_id ?? null,
            input_tokens: u.input_tokens ?? 0,
            output_tokens: u.output_tokens ?? 0,
            cache_read_input_tokens: u.cache_read_input_tokens || 0,
            cache_creation_input_tokens: u.cache_creation_input_tokens || 0,
            stop_reason: resp.stop_reason,
        });
        if (resp.stop_reason === 'refusal') return 'I can\'t help with that.';
        const text = resp.content.find(b => b.type === 'text');
        return text ? text.text : '';
    }

    async sendOpenAI(turns, systemMessage, started) {
        const messages = strictFormat([{ role: 'system', content: systemMessage }].concat(turns));
        this.lastRequest = { model: this.model_name, messages, ...this.params };
        const completion = await this.client.chat.completions.create(this.lastRequest);
        const choice = completion.choices[0];
        const u = completion.usage || {};
        this.logUsage({
            latency_ms: Date.now() - started,
            request_id: completion.id ?? null,
            input_tokens: u.prompt_tokens ?? 0,
            output_tokens: u.completion_tokens ?? 0,
            cache_read_input_tokens: u.prompt_tokens_details?.cached_tokens || 0,
            cache_creation_input_tokens: 0,
            reasoning_tokens: u.completion_tokens_details?.reasoning_tokens || 0,
            stop_reason: choice.finish_reason,
            ...(rateLimitStore.getStore()?.retries ? { ratelimit_wait_ms: rateLimitStore.getStore().wait_ms, ratelimit_retries: rateLimitStore.getStore().retries } : {}),
        });
        if (choice.finish_reason === 'length') throw new Error('Context length exceeded');
        return choice.message.content || '';
    }

    async sendVisionRequest(turns, systemMessage, imageBuffer) {
        throw new Error('foundry: vision not implemented');
    }

    async embed(text) {
        throw new Error('foundry: embeddings not configured');
    }
}

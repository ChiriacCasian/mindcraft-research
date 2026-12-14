import { callKind } from '../utils/usage_context.js';
import Anthropic from '@anthropic-ai/sdk';
import { strictFormat } from '../utils/text.js';
import { getKey } from '../utils/keys.js';
import { appendFileSync } from 'fs';

export class Claude {
    static prefix = 'anthropic';
    constructor(model_name, url, params) {
        this.model_name = model_name;
        this.params = params || {};

        let config = {};
        if (url)
            config.baseURL = url;
        
        config.apiKey = getKey('ANTHROPIC_API_KEY');

        this.anthropic = new Anthropic(config);
    }

    async sendRequest(turns, systemMessage) {
        const messages = strictFormat(turns);
        // Research fix: a history that ends with the agent's own message was sent as is, which the API treats as an
        // assistant prefill; claude-haiku-5-5 rejects that with a 400 ("does not support assistant message prefill")
        // and the turn was lost. Close it with the same filler strictFormat already uses between assistant turns.
        if (messages.length && messages[messages.length - 1].role === 'assistant')
            messages.push({ role: 'user', content: '_' });
        let res = null;
        const started = Date.now();
        // Research instrumentation: one JSONL line per call, failed calls included (they used to be missing, so the
        // dashboard showed 0 model-call errors for Claude agents). usage_log is set per agent in prompter.js.
        const logUsage = (entry) => {
            if (!this.usage_log) return;
            try {
                appendFileSync(this.usage_log, JSON.stringify({ ts: new Date().toISOString(), provider: 'anthropic',
                    model: this.model_name, kind: callKind(), latency_ms: Date.now() - started, ...entry }) + '\n');
            } catch (e) { console.warn('token usage log failed:', e.message); }
        };
        try {
            console.log(`Awaiting anthropic response from ${this.model_name}...`)
            if (!this.params.max_tokens) {
                if (this.params.thinking?.budget_tokens) {
                    this.params.max_tokens = this.params.thinking.budget_tokens + 1000;
                    // max_tokens must be greater than thinking.budget_tokens
                } else {
                    this.params.max_tokens = 4096;
                }
            }
            const resp = await this.anthropic.messages.create({
                model: this.model_name || "claude-sonnet-4-6",
                system: systemMessage,
                messages: messages,
                ...(this.params || {})
            });

            console.log('Received.')
            if (resp.usage) logUsage({
                request_id: resp._request_id ?? null,
                input_tokens: resp.usage.input_tokens,
                output_tokens: resp.usage.output_tokens,
                cache_read_input_tokens: resp.usage.cache_read_input_tokens || 0,
                cache_creation_input_tokens: resp.usage.cache_creation_input_tokens || 0,
                stop_reason: resp.stop_reason,
            });
            // get first content of type text
            const textContent = resp.content.find(content => content.type === 'text');
            if (textContent) {
                res = textContent.text;
            } else {
                // Research fix: an empty reply used to become the text 'No response from Claude.', which the agent then
                // said to its teammates as its own words. It is now an empty response (no message is sent).
                console.warn('No text content found in the response.');
                res = '';
            }
        }
        catch (err) {
            if (err.message.includes("does not support image input")) {
                res = "Vision is only supported by certain models.";
            } else {
                // Research fix: a failed call used to return 'My brain disconnected, try again.', which the agent said to
                // its teammates as its own words. A failed call is now an empty response (no message is sent).
                res = '';
            }
            // Research: one line instead of the whole error object (headers included); the call is in token_usage.
            const msg = String(err?.message || err).replace(/\s+/g, ' ').slice(0, 500);
            console.error(`anthropic request failed: ${err?.status ?? ''} ${msg}`);
            logUsage({ error: msg, status: err?.status ?? null, request_id: err?.requestID ?? err?.request_id ?? null });
        }
        return res;
    }

    async sendVisionRequest(turns, systemMessage, imageBuffer) {
        const imageMessages = [...turns];
        imageMessages.push({
            role: "user",
            content: [
                {
                    type: "text",
                    text: systemMessage
                },
                {
                    type: "image",
                    source: {
                        type: "base64",
                        media_type: "image/jpeg",
                        data: imageBuffer.toString('base64')
                    }
                }
            ]
        });

        return this.sendRequest(imageMessages, systemMessage);
    }

    async embed(text) {
        throw new Error('Embeddings are not supported by Claude.');
    }
}

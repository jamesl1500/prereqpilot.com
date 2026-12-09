/**
 * Single entry point for every Claude call in the app.
 *
 * - Model is configurable with ANTHROPIC_MODEL (default: claude-opus-5-5).
 * - All requests stream, so long outputs don't hit HTTP timeouts.
 * - Provider errors are mapped to AiError, whose message is safe to show users.
 */
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { z } from 'zod';

export const DEFAULT_MODEL = 'claude-opus-5-5';

/** Models that accept server-side refusal fallbacks. */
const FALLBACK_CAPABLE = new Set([
  'claude-opus-5-5',
  'claude-opus-5',
  'claude-sonnet-5-5',
  'claude-fable-5-1',
  'claude-fable-5-2',
]);

export type Effort = 'low' | 'medium' | 'high';

export class AiError extends Error {
  constructor(message: string, public readonly status: number = 502, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'AiError';
  }
}

export interface ClaudeRequest {
  system: string;
  messages: Anthropic.Beta.BetaMessageParam[];
  effort?: Effort;
  maxTokens?: number;
}

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new AiError('AI features are not configured yet.', 503);
  }
  client ??= new Anthropic();
  return client;
}

function buildParams({ system, messages, effort = 'low', maxTokens = 8000 }: ClaudeRequest) {
  const model = process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;
  return {
    model,
    max_tokens: maxTokens,
    system,
    messages,
    output_config: { effort },
    cache_control: { type: 'ephemeral' as const },
    ...(FALLBACK_CAPABLE.has(model)
      ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }
      : {}),
  };
}

export function toAiError(error: unknown): AiError {
  if (error instanceof AiError) return error;
  const options = { cause: error };
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return new AiError('AI features are not configured correctly.', 503, options);
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new AiError('The AI service is busy. Please try again in a minute.', 429, options);
  }
  if (error instanceof Anthropic.APIError) {
    return new AiError('The AI service had a problem. Please try again.', 502, options);
  }
  return new AiError('Something went wrong while generating a response.', 502, options);
}

function assertComplete(stopReason: string | null | undefined) {
  if (stopReason === 'refusal') {
    throw new AiError("The AI couldn't help with that request.", 422);
  }
  if (stopReason === 'max_tokens') {
    throw new AiError('The response was too long to finish. Try a smaller request.', 502);
  }
}

/** Plain-text completion. */
export async function generateText(request: ClaudeRequest): Promise<string> {
  try {
    const message = await getClient().beta.messages.stream(buildParams(request)).finalMessage();
    assertComplete(message.stop_reason);
    const text = message.content
      .flatMap((block) => (block.type === 'text' ? [block.text] : []))
      .join('')
      .trim();
    if (!text) throw new AiError('The AI returned an empty response.');
    return text;
  } catch (error) {
    throw toAiError(error);
  }
}

/** Completion constrained to, and validated against, a Zod schema. */
export async function generateStructured<Schema extends z.ZodType>(
  schema: Schema,
  request: ClaudeRequest
): Promise<z.infer<Schema>> {
  try {
    const params = buildParams(request);
    const message = await getClient()
      .beta.messages.stream({
        ...params,
        output_config: { ...params.output_config, format: betaZodOutputFormat(schema) },
      })
      .finalMessage();
    assertComplete(message.stop_reason);
    if (message.parsed_output == null) throw new AiError('The AI response could not be read.');
    return message.parsed_output as z.infer<Schema>;
  } catch (error) {
    throw toAiError(error);
  }
}

/**
 * Streaming text completion. Resolves only once the first token has arrived, so
 * configuration, rate-limit and refusal errors surface as a normal rejection
 * (and a proper HTTP status) instead of a broken 200 response.
 */
export async function streamText(request: ClaudeRequest): Promise<ReadableStream<Uint8Array>> {
  try {
    const stream = getClient().beta.messages.stream(buildParams(request));
    const events = stream[Symbol.asyncIterator]();

    const nextText = async (): Promise<string | null> => {
      for (;;) {
        const { value, done } = await events.next();
        if (done) {
          assertComplete((await stream.finalMessage()).stop_reason);
          return null;
        }
        if (value.type === 'content_block_delta' && value.delta.type === 'text_delta') {
          return value.delta.text;
        }
      }
    };

    const first = await nextText();
    if (first === null) throw new AiError('The AI returned an empty response.');

    const encoder = new TextEncoder();
    return new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(first));
      },
      async pull(controller) {
        try {
          const text = await nextText();
          if (text === null) controller.close();
          else controller.enqueue(encoder.encode(text));
        } catch (error) {
          // A mid-stream failure can't change the status code, so say so in-line.
          controller.enqueue(encoder.encode(`\n\n_${toAiError(error).message}_`));
          controller.close();
        }
      },
      cancel() {
        stream.abort();
      },
    });
  } catch (error) {
    throw toAiError(error);
  }
}

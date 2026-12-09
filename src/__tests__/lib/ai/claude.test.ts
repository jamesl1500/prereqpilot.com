/**
 * @jest-environment node
 */
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { generateStructured, generateText, streamText } from '@/lib/ai/claude';

const mockStream = jest.fn();

jest.mock('@anthropic-ai/sdk', () => {
  class APIError extends Error {}
  class AuthenticationError extends APIError {}
  class PermissionDeniedError extends APIError {}
  class RateLimitError extends APIError {}
  const Client: any = jest.fn(() => ({ beta: { messages: { stream: (p: unknown) => mockStream(p) } } }));
  Object.assign(Client, { APIError, AuthenticationError, PermissionDeniedError, RateLimitError });
  return { __esModule: true, default: Client };
});

const request = { system: 's', messages: [{ role: 'user' as const, content: 'hi' }] };
const reply = (extra: object) => ({
  finalMessage: async () => ({ stop_reason: 'end_turn', content: [{ type: 'text', text: 'hello' }], ...extra }),
});

describe('claude client', () => {
  const env = { ...process.env };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.ANTHROPIC_API_KEY = 'test-key';
    delete process.env.ANTHROPIC_MODEL;
  });

  afterAll(() => {
    process.env = env;
  });

  it('reports 503 without an API key', async () => {
    delete process.env.ANTHROPIC_API_KEY;
    await expect(generateText(request)).rejects.toMatchObject({ status: 503 });
    expect(mockStream).not.toHaveBeenCalled();
  });

  it('uses the default model with refusal fallbacks', async () => {
    mockStream.mockReturnValue(reply({}));
    await expect(generateText(request)).resolves.toBe('hello');
    expect(mockStream).toHaveBeenCalledWith(
      expect.objectContaining({ model: 'claude-opus-5-5', fallbacks: 'default', output_config: { effort: 'low' } })
    );
  });

  it('honours ANTHROPIC_MODEL and omits fallbacks where unsupported', async () => {
    process.env.ANTHROPIC_MODEL = 'claude-haiku-5-5';
    mockStream.mockReturnValue(reply({}));
    await generateText(request);
    expect(mockStream.mock.calls[0][0]).not.toHaveProperty('fallbacks');
  });

  it.each([
    ['refusal', 422],
    ['max_tokens', 502],
  ])('rejects a %s stop reason', async (stop_reason, status) => {
    mockStream.mockReturnValue(reply({ stop_reason }));
    await expect(generateText(request)).rejects.toMatchObject({ status });
  });

  it('maps rate limits without leaking provider details', async () => {
    mockStream.mockReturnValue({
      finalMessage: async () => {
        throw new (Anthropic as any).RateLimitError('org_123 exceeded');
      },
    });
    await expect(generateText(request)).rejects.toMatchObject({
      status: 429,
      message: expect.not.stringContaining('org_123'),
    });
  });

  it('returns parsed structured output', async () => {
    mockStream.mockReturnValue(reply({ parsed_output: { ok: true } }));
    await expect(generateStructured(z.object({ ok: z.boolean() }), request)).resolves.toEqual({ ok: true });
    expect(mockStream.mock.calls[0][0].output_config.format).toBeDefined();
  });

  it('streams text deltas', async () => {
    mockStream.mockReturnValue({
      async *[Symbol.asyncIterator]() {
        yield { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Hel' } };
        yield { type: 'content_block_delta', delta: { type: 'text_delta', text: 'lo' } };
      },
      finalMessage: async () => ({ stop_reason: 'end_turn' }),
    });
    const stream = await streamText(request);
    await expect(new Response(stream).text()).resolves.toBe('Hello');
  });
});

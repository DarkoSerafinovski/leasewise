import {
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { APIConnectionTimeoutError, APIError } from 'groq-sdk';
import { AiAnalysisHandler } from './ai-analysis.service';

const mockCreate = jest.fn();
const mockModelsList = jest.fn();
const mockGroqCtor = jest.fn();

jest.mock('groq-sdk', () => {
  class APIError extends Error {
    constructor(
      public status: number | undefined,
      message: string,
    ) {
      super(message);
    }
  }
  class APIConnectionError extends APIError {}
  class APIConnectionTimeoutError extends APIConnectionError {}
  class Groq {
    chat = { completions: { create: mockCreate } };
    models = { list: mockModelsList };
    constructor(opts: unknown) {
      mockGroqCtor(opts);
    }
  }
  return {
    __esModule: true,
    default: Groq,
    APIError,
    APIConnectionError,
    APIConnectionTimeoutError,
  };
});

const CONFIG: Record<string, string | number> = {
  GROQ_API_KEY: 'test-key',
  GROQ_MODEL: 'test/model',
  GROQ_TIMEOUT_MS: 15000,
  GROQ_MAX_RETRIES: 3,
};

const config = {
  getOrThrow: (key: string) => {
    if (!(key in CONFIG)) throw new Error(`missing ${key}`);
    return CONFIG[key];
  },
} as unknown as ConfigService;

type ErrorCtor = new (status: number | undefined, message: string) => Error;

describe('AiAnalysisHandler', () => {
  beforeEach(() => jest.clearAllMocks());

  it('konstruktor ne pravi mrežne pozive i čita ključ/model/timeout/retry iz konfiguracije', () => {
    const handler = new AiAnalysisHandler(config);
    expect(mockModelsList).not.toHaveBeenCalled();
    expect(mockCreate).not.toHaveBeenCalled();
    expect(mockGroqCtor).toHaveBeenCalledWith({
      apiKey: 'test-key',
      timeout: 15000,
      maxRetries: 3,
    });
    expect(handler.model).toBe('test/model');
  });

  it('uklanja <think> blok reasoning modela iz odgovora', async () => {
    mockCreate.mockResolvedValue({
      choices: [
        {
          message: {
            content: '<think>\nplaniram odgovor\n</think>\n# Analiza',
          },
        },
      ],
    });
    await expect(new AiAnalysisHandler(config).execute({ a: 1 })).resolves.toBe(
      '# Analiza',
    );
  });

  it('odgovor koji je samo reasoning (presečen) daje 503, ne prazan izveštaj', async () => {
    mockCreate.mockResolvedValue({
      choices: [{ message: { content: '<think>razmišljam bez kraja' } }],
    });
    await expect(
      new AiAnalysisHandler(config).execute({ a: 1 }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('koristi konfigurisani model i vraća tekst', async () => {
    mockCreate.mockResolvedValue({
      choices: [{ message: { content: '# Analiza' } }],
    });
    const out = await new AiAnalysisHandler(config).execute({ a: 1 });
    expect(out).toBe('# Analiza');
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({ model: 'test/model' }),
    );
  });

  it('prompt više ne traži „ćelavu“ latinicu', async () => {
    mockCreate.mockResolvedValue({ choices: [{ message: { content: 'ok' } }] });
    await new AiAnalysisHandler(config).execute({ a: 1 });
    const [{ messages }] = mockCreate.mock.calls[0] as [
      { messages: Array<{ content: string }> },
    ];
    expect(messages[0].content).toContain('dijakriticima');
    expect(messages[0].content).not.toMatch(/NIKADA nemoj koristiti slova/);
  });

  it('timeout posle retry-ja → 503', async () => {
    mockCreate.mockRejectedValue(
      new (APIConnectionTimeoutError as unknown as ErrorCtor)(
        undefined,
        'Request timed out.',
      ),
    );
    await expect(
      new AiAnalysisHandler(config).execute({ a: 1 }),
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('429 → 503, ostale greške → 500', async () => {
    const handler = new AiAnalysisHandler(config);
    mockCreate.mockRejectedValueOnce(
      new (APIError as unknown as ErrorCtor)(429, 'rate limit'),
    );
    await expect(handler.execute({ a: 1 })).rejects.toThrow(
      ServiceUnavailableException,
    );
    mockCreate.mockRejectedValueOnce(
      new (APIError as unknown as ErrorCtor)(400, 'bad'),
    );
    await expect(handler.execute({ a: 1 })).rejects.toThrow(
      InternalServerErrorException,
    );
  });

  it('prazan odgovor → 500', async () => {
    mockCreate.mockResolvedValue({ choices: [] });
    await expect(
      new AiAnalysisHandler(config).execute({ a: 1 }),
    ).rejects.toThrow(InternalServerErrorException);
  });
});

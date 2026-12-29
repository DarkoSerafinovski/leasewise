import type { ConfigService } from '@nestjs/config';
import { ExplanationWriter } from './explanation-writer';
import { SECTION_TITLES, type SimulationFacts } from './simulation-facts';

const mockCreate = jest.fn();
const mockGroqCtor = jest.fn();

jest.mock('groq-sdk', () => ({
  __esModule: true,
  default: class {
    chat = { completions: { create: mockCreate } };
    constructor(options: unknown) {
      mockGroqCtor(options);
    }
  },
}));

const config = (fallback = 'drugi/model') => {
  const values: Record<string, string | number> = {
    GROQ_API_KEY: 'test-key',
    GROQ_MODEL: 'prvi/model',
    GROQ_FALLBACK_MODEL: fallback,
    GROQ_TIMEOUT_MS: 15000,
    GROQ_MAX_RETRIES: 0,
  };
  return { getOrThrow: (key: string) => values[key] } as ConfigService;
};

const facts: SimulationFacts = {
  outcome: 'better',
  summary: 'Uz kredit na kraju imate 1.270 € više.',
  sections: SECTION_TITLES.map((title) => ({
    title,
    paragraphs: ['Rata je 395 €.'],
  })),
};

const answer = (text: string) => ({
  choices: [
    {
      message: {
        content: SECTION_TITLES.map((title) => `## ${title}\n${text}`).join(
          '\n',
        ),
      },
    },
  ],
});

const usedModels = () =>
  mockCreate.mock.calls.map(([{ model }]: [{ model: string }]) => model);

describe('ExplanationWriter', () => {
  beforeEach(() => jest.resetAllMocks());

  it('šalje samo zaključak i činjenice, i vraća odeljke sa modelom', async () => {
    mockCreate.mockResolvedValue(answer('Mesečno dajete 395 €.'));

    const written = await new ExplanationWriter(config()).write(facts);

    expect(written?.model).toBe('prvi/model');
    expect(written?.sections[0].paragraphs).toEqual(['Mesečno dajete 395 €.']);
    const [{ messages }] = mockCreate.mock.calls[0] as [
      { messages: { content: string }[] },
    ];
    expect(messages[1].content).toContain('ZAKLJUČAK: Uz kredit');
    // Prompt i odgovor moraju da stanu u 8.000 tokena u minuti.
    expect(messages[0].content.length).toBeLessThan(3000);
  });

  it('uklanja razmišljanje modela', async () => {
    const reply = answer('Rata je 395 €.');
    reply.choices[0].message.content = `<think>999</think>${reply.choices[0].message.content}`;
    mockCreate.mockResolvedValue(reply);
    await expect(
      new ExplanationWriter(config()).write(facts),
    ).resolves.not.toBeNull();
  });

  it('potrošen limit prvog modela: piše drugi', async () => {
    mockCreate
      .mockRejectedValueOnce(new Error('429'))
      .mockResolvedValueOnce(answer('Rata je 395 €.'));
    const written = await new ExplanationWriter(config()).write(facts);
    expect(written?.model).toBe('drugi/model');
  });

  it('izmišljen broj: pokušava drugi model, a zatim odustaje', async () => {
    mockCreate.mockResolvedValue(answer('Rata je 999 €.'));
    await expect(
      new ExplanationWriter(config()).write(facts),
    ).resolves.toBeNull();
    expect(usedModels()).toEqual(['prvi/model', 'drugi/model']);
  });

  it('isti model na oba mesta se ne zove dvaput', async () => {
    mockCreate.mockRejectedValue(new Error('timeout'));
    await new ExplanationWriter(config('prvi/model')).write(facts);
    expect(usedModels()).toEqual(['prvi/model']);
  });
});

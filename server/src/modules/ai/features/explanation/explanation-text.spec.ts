import { findProblem, parseSections } from './explanation-text';
import {
  SECTION_TITLES,
  type Outcome,
  type SimulationFacts,
} from './simulation-facts';

const markdown = (first: string) =>
  `## ${SECTION_TITLES[0]}\n${first}\n\n## ${SECTION_TITLES[1]}\nPazite.\n\n## ${SECTION_TITLES[2]}\nUporedite ponude.`;

const facts = (outcome: Outcome): SimulationFacts => ({
  outcome,
  summary: 'Na kraju imate 1.270 € razlike.',
  sections: [
    {
      title: SECTION_TITLES[0],
      paragraphs: ['Rata je 395 € tokom 60 meseci, a kamata 6,9%.'],
    },
  ],
});

const check = (text: string, outcome: Outcome = 'better') =>
  findProblem(parseSections(markdown(text)) ?? [], facts(outcome));

describe('parseSections', () => {
  it('čisti podebljan tekst, nabrajanje i razmak ispred procenta', () => {
    expect(parseSections(markdown('- **Kamata** je 6,9 %.'))?.[0]).toEqual({
      title: SECTION_TITLES[0],
      paragraphs: ['Kamata je 6,9%.'],
    });
  });

  it.each([
    ['uvod pre naslova', `Zdravo!\n${markdown('Tekst.')}`],
    ['presečen odgovor', `## ${SECTION_TITLES[0]}\nTekst.`],
    ['prazan odeljak', markdown('')],
    ['drugi naslov', markdown('Tekst.').replace('Na šta', 'O čemu')],
    ['prazan odgovor', ''],
  ])('odbija: %s', (_name, text) => {
    expect(parseSections(text)).toBeNull();
  });
});

describe('findProblem', () => {
  it.each([
    'Rata je 395 € tokom 60 meseci.',
    'Kamata je 6.9%, a razlika 1270 €.',
    'Razlika je 1 270 €.',
    'U 60. mesecu plaćate poslednju ratu.',
  ])('prihvata iste brojeve u drugom zapisu: %s', (text) => {
    expect(check(text)).toBeNull();
  });

  it.each([
    ['Rata je 400 €.', 'nepoznati brojevi: 400'],
    ['Razlika je 1.271 €.', 'nepoznati brojevi: 1271'],
    ['Rata je 395 dinara.', 'pogrešna valuta'],
    ['Рата је 395 €.', 'pismo nije latinica'],
    ['Zarada bi donio više.', 'tekst nije ekavica'],
    ['Platite 395 € mjesečno.', 'tekst nije ekavica'],
    ['这 je dobro.', 'pismo nije latinica'],
  ])('odbija: %s', (text, problem) => {
    expect(check(text)).toBe(problem);
  });

  it('odbija tekst bez broja iz upozorenja', () => {
    const warned = facts('better');
    warned.sections.push({
      title: SECTION_TITLES[1],
      paragraphs: ['Novac se troši do kraja u 42. mesecu.'],
    });
    const problem = (text: string) =>
      findProblem(parseSections(markdown(text)) ?? [], warned);
    expect(problem('Rata je 395 €.')).toBe(
      'izostavljeni brojevi iz upozorenja: 42',
    );
    expect(problem('Novac traje do 42. meseca.')).toBeNull();
  });

  it.each<[Outcome, string]>([
    ['better', 'Finansiranje je skuplje od keša.'],
    ['better', 'Zato je keš bolji izbor.'],
    ['better', 'Na kraju imate manje nego uz keš.'],
    ['worse', 'Zato je lizing povoljniji.'],
    ['worse', 'Finansiranje je bolje od keša.'],
    ['equal', 'Kredit je isplativiji.'],
  ])('%s: odbija suprotan zaključak „%s“', (outcome, text) => {
    expect(check(text, outcome)).toBe('tekst protivreči zaključku');
  });

  it.each<[Outcome, string]>([
    ['better', 'Zato je finansiranje bolje od keša.'],
    ['better', 'Ako ulaganje podbaci, na kraju imate manje nego uz keš.'],
    ['worse', 'Finansiranje je bolje tek kada ulaganje donosi više.'],
    ['worse', 'Na kraju imate manje nego uz keš.'],
  ])('%s: prihvata „%s“', (outcome, text) => {
    expect(check(text, outcome)).toBeNull();
  });
});

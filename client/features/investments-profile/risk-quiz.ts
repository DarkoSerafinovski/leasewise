/** Isti nazivi kao `RiskQuizAnswers` na serveru (`risk-quiz.ts`). */
export interface RiskQuizAnswers {
  lossReaction: number;
  outcomeRange: number;
  horizon: number;
  lossCapacity: number;
  experience: number;
}

interface RiskQuestion {
  name: keyof RiskQuizAnswers;
  text: string;
  /** Redosled je bitan: serveru se šalje redni broj, od najopreznijeg. */
  options: [string, string, string, string];
}

export const RISK_QUESTIONS: RiskQuestion[] = [
  {
    name: "lossReaction",
    text: "Uložili ste 10.000 €, a posle godinu dana imate 8.000 €. Šta radite?",
    options: [
      "Prodajem sve, ne želim da izgubim još",
      "Prodajem deo",
      "Ne diram ništa i čekam oporavak",
      "Ulažem još, dok je jeftinije",
    ],
  },
  {
    name: "outcomeRange",
    text: "Ulažete 10.000 € na godinu dana. Koji ishod vam najviše odgovara?",
    options: [
      "Između 9.800 € i 10.500 €",
      "Između 9.000 € i 11.500 €",
      "Između 8.000 € i 13.000 €",
      "Između 6.000 € i 16.000 €",
    ],
  },
  {
    name: "horizon",
    text: "Kada bi vam taj novac mogao zatrebati?",
    options: [
      "U narednih godinu dana",
      "Za 1 do 3 godine",
      "Za 3 do 5 godina",
      "Tek za više od 5 godina",
    ],
  },
  {
    name: "lossCapacity",
    text: "Uloženi novac plaća ratu za auto, ali se potroši pre kraja. Šta možete sami?",
    options: [
      "Ništa, nemam odakle da plaćam ratu",
      "Da plaćam nekoliko meseci",
      "Da plaćam veći deo rate do kraja",
      "Da plaćam celu ratu do kraja",
    ],
  },
  {
    name: "experience",
    text: "Da li ste do sada ulagali?",
    options: [
      "Nikada",
      "Samo štednja ili investicioni fond",
      "Da, u akcije ili ETF",
      "Da, redovno već nekoliko godina",
    ],
  },
];

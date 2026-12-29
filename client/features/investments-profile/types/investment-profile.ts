export interface RiskTolerance {
  id: number;
  name: string;
  max_risk_score: number;
  description: string;
}

export interface ExperienceLevel {
  id: number;
  name: string;
  access_level: number;
}

export interface InvestmentProfile {
  id: string;
  user_id: string;
  risk_tolerance_id: number;
  risk_tolerance: RiskTolerance;
  experience_level_id: number;
  experience_level: ExperienceLevel;
  last_test_date?: string;
  /** Do kada novac može zatrebati; `null` kada nema granice ili odgovora. */
  horizonMonths: number | null;
  /** Zašto upitnik treba ponoviti; `null` kada ne treba. */
  renewalReason: "expired" | "new_question" | null;
}

export interface InvestmentProfileOptions {
  risks: RiskTolerance[];
  experiences: ExperienceLevel[];
}

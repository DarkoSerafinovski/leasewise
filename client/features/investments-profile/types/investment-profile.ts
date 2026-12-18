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
  preferred_asset_classes: string[];
  last_test_date?: string;
}

export interface InvestmentProfileOptions {
  risks: RiskTolerance[];
  experiences: ExperienceLevel[];
}

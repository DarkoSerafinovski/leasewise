export interface RiskLevel {
  id: number;
  name: string;
  max_risk_score: number;
  description?: string;
}

export interface ExperienceLevel {
  id: number;
  name: string;
  access_level: number;
}

import { IsInt, Max, Min } from 'class-validator';
import {
  MAX_QUIZ_ANSWER,
  type RiskQuizAnswers,
} from 'src/common/finance/risk-quiz';

/** Odgovori iz upitnika; nivo rizika i iskustva određuje server. */
export class UpsertInvestmentProfileDto implements RiskQuizAnswers {
  @IsInt()
  @Min(0)
  @Max(MAX_QUIZ_ANSWER)
  lossReaction!: number;

  @IsInt()
  @Min(0)
  @Max(MAX_QUIZ_ANSWER)
  outcomeRange!: number;

  @IsInt()
  @Min(0)
  @Max(MAX_QUIZ_ANSWER)
  horizon!: number;

  @IsInt()
  @Min(0)
  @Max(MAX_QUIZ_ANSWER)
  lossCapacity!: number;

  @IsInt()
  @Min(0)
  @Max(MAX_QUIZ_ANSWER)
  experience!: number;
}

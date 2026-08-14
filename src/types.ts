export type Locale = 'zh-CN' | 'en-US';

export interface Consent {
  saveReport: boolean;
  advisorContact: boolean;
  marketing: boolean;
}

export interface AssessmentAnswers {
  household_stage: string;
  income_contributors: string;
  top_financial_concerns: string[];
  financial_understanding: number;
  financial_control: number;
  unexpected_event_preparedness: number;
  future_financial_confidence: number;
  income_interruption_months: number;
  monthly_net_income: number;
  monthly_total_expenses: number;
  monthly_surplus_band: number;
  expense_tracking: number;
  emergency_fund_months: number;
  emergency_1000_response: number;
  debt_types: string[];
  debt_payment_to_income: number;
  high_interest_debt_status: number;
  debt_payoff_plan: number;
  life_insurance_status: number;
  survivor_support_duration: number;
  income_protection_status: number;
  estate_protection_items: string[];
  savings_investment_rate: number;
  planning_maturity: number;
}

export interface AssessmentPayload {
  assessmentId: 'family_financial_health_mvp';
  version: string;
  locale: Locale;
  currency: string;
  completedAt: string;
  consent: Consent;
  answers: AssessmentAnswers;
}

export type StatusColor = 'green' | 'yellow' | 'orange' | 'red';
export type HealthLevel = 'strong' | 'developing' | 'vulnerable' | 'urgent';

export interface DimensionResult {
  score: number;
  max: number;
  percent: number;
  status: StatusColor;
  titleKey: string;
}

export interface DimensionsMap {
  financial_clarity_control: DimensionResult;
  cash_flow_budgeting: DimensionResult;
  emergency_resilience: DimensionResult;
  debt_health: DimensionResult;
  insurance_protection: DimensionResult;
  savings_planning: DimensionResult;
  estate_legacy: DimensionResult;
}

export interface ScoreResult {
  totalScore: number;
  level: HealthLevel;
  levelLabel: string;
  dimensions: DimensionsMap;
  flags: string[];
}

export interface QuestionOption {
  value: number | string;
  label: string;
}

export interface Question {
  id: string;
  section: string;
  field: keyof AssessmentAnswers;
  type: 'single_select' | 'multi_select' | 'currency';
  required: boolean;
  scored: boolean | 'derived';
  label: string;
  currency?: string;
  min?: number;
  options?: QuestionOption[];
  maxSelections?: number;
  validation?: {
    exclusive_values?: string[];
  };
}

export interface Section {
  id: string;
  title: string;
}

export interface QuestionnaireData {
  version: string;
  assessment_id: string;
  locale: Locale;
  currency: string;
  title: string;
  description: string;
  sections: Section[];
  questions: Question[];
}

export interface StrengthItem {
  title: string;
  evidence: string;
}

export interface PriorityGapItem {
  priority: number;
  title: string;
  whyItMatters: string;
  evidence: string;
}

export interface Action30DaysItem {
  action: string;
  reason: string;
  firstStep: string;
}

export interface Goal12MonthsItem {
  goal: string;
  measure: string;
}

export interface AIReport {
  reportTitle: string;
  score: number;
  level: HealthLevel;
  levelLabel: string;
  oneSentenceSummary: string;
  scoreExplanation: string;
  strengths: StrengthItem[];
  priorityGaps: PriorityGapItem[];
  actions30Days: Action30DaysItem[];
  goals12Months: Goal12MonthsItem[];
  advisorQuestions: string[];
  dataChecks: string[];
  disclaimer: string;
}

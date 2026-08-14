import { AssessmentAnswers, DimensionsMap, HealthLevel, Locale, ScoreResult, StatusColor } from './types';

export function getStatusColor(percent: number): StatusColor {
  if (percent >= 75) return 'green';
  if (percent >= 60) return 'yellow';
  if (percent >= 40) return 'orange';
  return 'red';
}

export function calculateFinancialHealthScore(answers: AssessmentAnswers, locale: Locale = 'zh-CN'): ScoreResult {
  // 1. 财务理解与控制 (10分)
  const clarityRaw = (answers.financial_understanding || 0) + (answers.financial_control || 0);
  const clarityScore = Math.round(((clarityRaw / 8) * 10) * 100) / 100;
  const clarityPercent = Math.round((clarityScore / 10) * 100);

  // 2. 现金流与预算 (20分)
  const netIncome = answers.monthly_net_income || 0;
  const totalExpenses = answers.monthly_total_expenses || 0;
  const monthlySurplus = netIncome - totalExpenses;
  const surplusRate = netIncome > 0 ? monthlySurplus / netIncome : 0;

  let derivedSurplusScore = 0;
  if (monthlySurplus < 0) {
    derivedSurplusScore = 0;
  } else if (surplusRate < 0.01) {
    derivedSurplusScore = 1;
  } else if (surplusRate < 0.06) {
    derivedSurplusScore = 2;
  } else if (surplusRate < 0.16) {
    derivedSurplusScore = 3;
  } else {
    derivedSurplusScore = 4;
  }

  const cashFlowRaw = derivedSurplusScore +
    (answers.monthly_surplus_band || 0) +
    (answers.expense_tracking || 0) +
    (answers.emergency_1000_response || 0);

  const cashFlowScore = Math.round(((cashFlowRaw / 16) * 20) * 100) / 100;
  const cashFlowPercent = Math.round((cashFlowScore / 20) * 100);

  // 3. 应急与财务韧性 (15分)
  const emergencyRaw = (answers.unexpected_event_preparedness || 0) +
    (answers.future_financial_confidence || 0) +
    (answers.income_interruption_months || 0) +
    (answers.emergency_fund_months || 0);

  const emergencyScore = Math.round(((emergencyRaw / 16) * 15) * 100) / 100;
  const emergencyPercent = Math.round((emergencyScore / 15) * 100);

  // 4. 债务健康 (15分)
  const debtTypes = answers.debt_types || [];
  const highCostTypes = debtTypes.filter(t => ['credit_card', 'personal_loan', 'medical_debt'].includes(t));
  let derivedDebtScore = 4;
  if (debtTypes.includes('none') || debtTypes.length === 0) {
    derivedDebtScore = 4;
  } else if (highCostTypes.length === 0) {
    derivedDebtScore = 3;
  } else if (highCostTypes.length === 1) {
    derivedDebtScore = 2;
  } else if (highCostTypes.length === 2) {
    derivedDebtScore = 1;
  } else {
    derivedDebtScore = 0;
  }

  const debtRaw = derivedDebtScore +
    (answers.debt_payment_to_income || 0) +
    (answers.high_interest_debt_status || 0) +
    (answers.debt_payoff_plan || 0);

  const debtScore = Math.round(((debtRaw / 16) * 15) * 100) / 100;
  const debtPercent = Math.round((debtScore / 15) * 100);

  // 5. 保险与收入保护 (15分)
  const insuranceRaw = (answers.life_insurance_status || 0) +
    (answers.survivor_support_duration || 0) +
    (answers.income_protection_status || 0);

  const insuranceScore = Math.round(((insuranceRaw / 12) * 15) * 100) / 100;
  const insurancePercent = Math.round((insuranceScore / 15) * 100);

  // 6. 储蓄与规划成熟度 (20分)
  const savingsRaw = (answers.savings_investment_rate || 0) + (answers.planning_maturity || 0);
  const savingsScore = Math.round(((savingsRaw / 8) * 20) * 100) / 100;
  const savingsPercent = Math.round((savingsScore / 20) * 100);

  // 7. 受益人、遗嘱与基础传承 (5分)
  const estateItems = (answers.estate_protection_items || []).filter(item => item !== 'none' && item !== 'unsure');
  const estateRaw = Math.min(estateItems.length, 5);
  const estateScore = Math.round(((estateRaw / 5) * 5) * 100) / 100;
  const estatePercent = Math.round((estateScore / 5) * 100);

  const totalRawSum = clarityScore + cashFlowScore + emergencyScore + debtScore + insuranceScore + savingsScore + estateScore;
  const totalScore = Math.min(100, Math.max(0, Math.round(totalRawSum)));

  let level: HealthLevel = 'developing';
  let levelLabel = '';

  if (totalScore >= 80) {
    level = 'strong';
    levelLabel = locale === 'en-US' ? 'Strong financial foundation' : '财务基础稳健';
  } else if (totalScore >= 60) {
    level = 'developing';
    levelLabel = locale === 'en-US' ? 'Good progress with important gaps' : '正在建立，仍有明显缺口';
  } else if (totalScore >= 40) {
    level = 'vulnerable';
    levelLabel = locale === 'en-US' ? 'Financial resilience is limited' : '财务抗风险能力较弱';
  } else {
    level = 'urgent';
    levelLabel = locale === 'en-US' ? 'Priority risks need attention' : '优先处理关键风险';
  }

  const dimensions: DimensionsMap = {
    financial_clarity_control: {
      score: clarityScore,
      max: 10,
      percent: clarityPercent,
      status: getStatusColor(clarityPercent),
      titleKey: locale === 'en-US' ? 'Financial Clarity & Control' : '财务理解与控制',
    },
    cash_flow_budgeting: {
      score: cashFlowScore,
      max: 20,
      percent: cashFlowPercent,
      status: getStatusColor(cashFlowPercent),
      titleKey: locale === 'en-US' ? 'Cash Flow & Budgeting' : '现金流与预算',
    },
    emergency_resilience: {
      score: emergencyScore,
      max: 15,
      percent: emergencyPercent,
      status: getStatusColor(emergencyPercent),
      titleKey: locale === 'en-US' ? 'Emergency Resilience' : '应急与财务韧性',
    },
    debt_health: {
      score: debtScore,
      max: 15,
      percent: debtPercent,
      status: getStatusColor(debtPercent),
      titleKey: locale === 'en-US' ? 'Debt Health' : '债务健康',
    },
    insurance_protection: {
      score: insuranceScore,
      max: 15,
      percent: insurancePercent,
      status: getStatusColor(insurancePercent),
      titleKey: locale === 'en-US' ? 'Insurance & Protection' : '保险与收入保护',
    },
    savings_planning: {
      score: savingsScore,
      max: 20,
      percent: savingsPercent,
      status: getStatusColor(savingsPercent),
      titleKey: locale === 'en-US' ? 'Savings & Planning' : '储蓄与规划成熟度',
    },
    estate_legacy: {
      score: estateScore,
      max: 5,
      percent: estatePercent,
      status: getStatusColor(estatePercent),
      titleKey: locale === 'en-US' ? 'Estate & Legacy Essentials' : '受益人、遗嘱与基础传承',
    },
  };

  const flags: string[] = [];
  if (monthlySurplus < 0) flags.push('negative_cash_flow');
  if (answers.emergency_fund_months <= 1) flags.push('low_emergency_fund');
  if (answers.high_interest_debt_status <= 1) flags.push('high_interest_debt_pressure');
  if (answers.debt_payment_to_income <= 1) flags.push('high_debt_payment_ratio');
  if (answers.life_insurance_status <= 1) flags.push('life_insurance_gap');
  if (answers.income_protection_status <= 1) flags.push('income_protection_gap');
  if (answers.savings_investment_rate <= 1) flags.push('low_savings_rate');
  if (
    !answers.estate_protection_items ||
    answers.estate_protection_items.includes('none') ||
    answers.estate_protection_items.includes('unsure') ||
    answers.estate_protection_items.length === 0
  ) {
    flags.push('estate_documents_gap');
  }

  // Cross check Q9/Q10 vs Q11 mismatch check
  if (netIncome > 0 && Math.abs(derivedSurplusScore - answers.monthly_surplus_band) >= 2) {
    flags.push('cash_flow_mismatch');
  }

  return {
    totalScore,
    level,
    levelLabel,
    dimensions,
    flags,
  };
}

import React from 'react';
import { ScoreResult, Locale, HealthLevel, StatusColor, DimensionResult, DimensionsMap } from '../types';
import { AlertTriangle, CheckCircle2, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react';

interface ScoreDashboardProps {
  scoreResult: ScoreResult;
  locale: Locale;
  onRecalculate?: () => void;
}

export const ScoreDashboard: React.FC<ScoreDashboardProps> = ({
  scoreResult,
  locale,
}) => {
  const isEn = locale === 'en-US';
  const { totalScore, level, levelLabel, dimensions, flags } = scoreResult;

  const getLevelBadge = (lvl: HealthLevel) => {
    switch (lvl) {
      case 'strong':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          ring: 'stroke-emerald-600',
        };
      case 'developing':
        return {
          bg: 'bg-slate-100 text-[#0f4c81] border-slate-200',
          ring: 'stroke-[#0f4c81]',
        };
      case 'vulnerable':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-200',
          ring: 'stroke-amber-500',
        };
      case 'urgent':
      default:
        return {
          bg: 'bg-rose-50 text-rose-800 border-rose-200',
          ring: 'stroke-rose-600',
        };
    }
  };

  const getStatusStyle = (status: StatusColor) => {
    switch (status) {
      case 'green':
        return { bar: 'bg-emerald-600', text: 'text-emerald-700', label: isEn ? 'Optimal' : '良好' };
      case 'yellow':
        return { bar: 'bg-slate-700', text: 'text-slate-700', label: isEn ? 'Fair' : '中等' };
      case 'orange':
        return { bar: 'bg-amber-500', text: 'text-amber-800', label: isEn ? 'Caution' : '偏低' };
      case 'red':
      default:
        return { bar: 'bg-rose-600', text: 'text-rose-700', label: isEn ? 'Critical' : '需优先改善' };
    }
  };

  const flagDescriptions: Record<string, { title: string; desc: string }> = {
    negative_cash_flow: {
      title: isEn ? 'Negative Monthly Cash Flow' : '收支不抵 / 现金流赤字',
      desc: isEn ? 'Expenses currently exceed income.' : '每月总支出已超过税后净收入。',
    },
    low_emergency_fund: {
      title: isEn ? 'Low Emergency Reserve' : '应急储蓄不足',
      desc: isEn ? 'Emergency fund covers less than 1 month.' : '应急资金少于1个月必要支出。',
    },
    high_interest_debt_pressure: {
      title: isEn ? 'High-Interest Debt Pressure' : '高息负债增量或利息负担',
      desc: isEn ? 'Debt with interest >10% is active.' : '存在利率超过10%的信用卡或消费贷款。',
    },
    high_debt_payment_ratio: {
      title: isEn ? 'High Debt-to-Income Ratio' : '负债还款占收入比过高',
      desc: isEn ? 'Debt payments consume >30% of income.' : '每月债务还款已占税后收入30%以上。',
    },
    life_insurance_gap: {
      title: isEn ? 'Life Insurance Gap' : '寿险保障缺乏或不确定',
      desc: isEn ? 'Primary earner lacks personal life coverage.' : '家庭主要收入者缺乏足额个人寿险。',
    },
    income_protection_gap: {
      title: isEn ? 'Income Protection Gap' : '收入中断保护不足',
      desc: isEn ? 'No 6-month income replacement plan.' : '缺乏半年以上疾病伤残收入替代方案。',
    },
    low_savings_rate: {
      title: isEn ? 'Low Monthly Savings Rate' : '储蓄与投资率偏低',
      desc: isEn ? 'Monthly savings rate is below 6%.' : '每月储蓄投资率低于收入的6%。',
    },
    estate_documents_gap: {
      title: isEn ? 'Incomplete Estate Documents' : '家庭继承与保护安排未完成',
      desc: isEn ? 'Beneficiary, will, or POA missing.' : '寿险受益人、遗嘱或授权文件未安排。',
    },
    cash_flow_mismatch: {
      title: isEn ? 'Data Check: Cash Flow Variance' : '数据提示：现金流账单与估算不一致',
      desc: isEn ? 'Monthly net income minus expense differs from surplus band answer.' : '收入减去支出计算出的结余率与账单概算有偏差，建议核对数据。',
    },
  };

  const badgeTheme = getLevelBadge(level);

  // SVG Gauge calculations
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (totalScore / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Total Score Banner Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          {/* Circular Gauge */}
          <div className="flex items-center gap-6">
            <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  className="stroke-slate-100"
                  strokeWidth="12"
                  fill="transparent"
                />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  className={`transition-all duration-1000 ease-out ${badgeTheme.ring}`}
                  strokeWidth="12"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-mono tracking-tight">
                  {totalScore}
                </span>
                <span className="text-[11px] text-slate-500 font-semibold tracking-wider uppercase">
                  / 100 {isEn ? 'PTS' : '分'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 text-xs font-bold rounded-md border ${badgeTheme.bg}`}>
                  {levelLabel}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                {isEn ? 'Household Financial Resilience Score' : '家庭财务健康与抗风险综合评分'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
                {isEn
                  ? 'Based on 24 indicators across 7 core dimensions. Evaluates cash flow stability, debt risk, emergency funds, and protection.'
                  : '综合评估涵盖财务控制、现金流、应急储蓄、债务结构、家庭保单及传承规划7大维度。'}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs space-y-2 w-full md:w-auto shrink-0">
            <div className="flex items-center gap-2 text-slate-900 font-bold">
              <TrendingUp className="w-4 h-4 text-[#0f4c81]" />
              <span>{isEn ? 'Score Tier Scale' : '100分评分区间'}</span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-600 text-[11px] font-medium">
              <div><span className="text-emerald-700 font-bold">80-100:</span> {isEn ? 'Strong' : '基础稳健'}</div>
              <div><span className="text-[#0f4c81] font-bold">60-79:</span> {isEn ? 'Developing' : '仍有缺口'}</div>
              <div><span className="text-amber-700 font-bold">40-59:</span> {isEn ? 'Vulnerable' : '抗风险弱'}</div>
              <div><span className="text-rose-700 font-bold">0-39:</span> {isEn ? 'Urgent' : '优先处理'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 7 Dimensions Breakdown Grid */}
      <div className="space-y-3">
        <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#0f4c81]" />
          <span>{isEn ? '7 Dimension Score Breakdown' : '7大维度得分明细'}</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(Object.entries(dimensions) as Array<[keyof DimensionsMap, DimensionResult]>).map(([key, dim]) => {
            const style = getStatusStyle(dim.status);

            return (
              <div key={key} className="bg-white border border-slate-200 rounded-lg p-4 space-y-3 shadow-xs hover:border-slate-300 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-slate-900">
                    {dim.titleKey}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${style.text} bg-slate-50 border border-slate-200`}>
                    {style.label}
                  </span>
                </div>

                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-500 font-mono">
                    <strong className="text-slate-900 text-base font-bold">{dim.score}</strong> / {dim.max} {isEn ? 'pts' : '分'}
                  </span>
                  <span className="font-mono text-slate-600 font-semibold">{dim.percent}%</span>
                </div>

                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-700 ${style.bar}`}
                    style={{ width: `${dim.percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Risk Warnings & Flags */}
      {flags.length > 0 && (
        <div className="bg-amber-50/60 border border-amber-200 rounded-lg p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-amber-900">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-700" />
            <h4 className="font-bold text-sm sm:text-base">
              {isEn ? `Identified Risk Warnings & Key Gaps (${flags.length})` : `重点关注与风险标志 (${flags.length} 项)`}
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {flags.map((flagKey) => {
              const info = flagDescriptions[flagKey] || {
                title: flagKey,
                desc: isEn ? 'Attention required for overall balance.' : '该项目需要引起关注。',
              };

              return (
                <div key={flagKey} className="bg-white border border-amber-200 rounded-lg p-3.5 flex items-start gap-3 shadow-xs">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <h5 className="text-xs font-bold text-slate-900">{info.title}</h5>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{info.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

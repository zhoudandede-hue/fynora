import React, { useState, useEffect } from 'react';
import { AssessmentAnswers, AIReport, Consent, Locale, QuestionnaireData, ScoreResult } from './types';
import zhCNQuestionnaire from './data/questionnaire.zh-CN.json';
import enUSQuestionnaire from './data/questionnaire.en-US.json';
import exampleAnswersData from './data/example.answers.json';

import { Navbar } from './components/Navbar';
import { QuestionnaireForm } from './components/QuestionnaireForm';
import { ScoreDashboard } from './components/ScoreDashboard';
import { ReportView } from './components/ReportView';
import { DevPackModal } from './components/DevPackModal';
import { calculateFinancialHealthScore } from './scoring';
import { RotateCcw, ArrowLeft, Sparkles, CheckCircle2, Shield } from 'lucide-react';

const STORAGE_KEY_ANSWERS = 'family_financial_health_answers_v1';
const STORAGE_KEY_CONSENT = 'family_financial_health_consent_v1';
const STORAGE_KEY_REPORT = 'family_financial_health_report_v1';

const defaultAnswers: AssessmentAnswers = {
  household_stage: 'couple',
  income_contributors: 'two',
  top_financial_concerns: ['emergency_fund', 'retirement'],
  financial_understanding: 2,
  financial_control: 2,
  unexpected_event_preparedness: 2,
  future_financial_confidence: 2,
  income_interruption_months: 2,
  monthly_net_income: 6000,
  monthly_total_expenses: 5000,
  monthly_surplus_band: 3,
  expense_tracking: 2,
  emergency_fund_months: 2,
  emergency_1000_response: 3,
  debt_types: ['mortgage'],
  debt_payment_to_income: 3,
  high_interest_debt_status: 4,
  debt_payoff_plan: 3,
  life_insurance_status: 2,
  survivor_support_duration: 2,
  income_protection_status: 2,
  estate_protection_items: ['retirement_beneficiary_updated'],
  savings_investment_rate: 2,
  planning_maturity: 2,
};

export default function App() {
  const [locale, setLocale] = useState<Locale>('zh-CN');
  const [answers, setAnswers] = useState<AssessmentAnswers>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ANSWERS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return defaultAnswers;
  });

  const [consent, setConsent] = useState<Consent>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONSENT);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return { saveReport: false, advisorContact: false, marketing: false };
  });

  const [isSubmitted, setIsSubmitted] = useState(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY_REPORT));
    } catch (e) {
      console.error(e);
      return false;
    }
  });
  const [scoreResult, setScoreResult] = useState<ScoreResult>(() =>
    calculateFinancialHealthScore(answers, 'zh-CN')
  );

  const [aiReport, setAiReport] = useState<AIReport | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REPORT);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error(e);
      return null;
    }
  });
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [devPackOpen, setDevPackOpen] = useState(false);

  const questionnaire: QuestionnaireData =
    locale === 'en-US'
      ? (enUSQuestionnaire as unknown as QuestionnaireData)
      : (zhCNQuestionnaire as unknown as QuestionnaireData);

  useEffect(() => {
    if (consent.saveReport) {
      try {
        localStorage.setItem(STORAGE_KEY_ANSWERS, JSON.stringify(answers));
        localStorage.setItem(STORAGE_KEY_CONSENT, JSON.stringify(consent));
        if (aiReport) {
          localStorage.setItem(STORAGE_KEY_REPORT, JSON.stringify(aiReport));
        }
      } catch (e) {
        console.error(e);
      }
    } else {
      try {
        localStorage.removeItem(STORAGE_KEY_ANSWERS);
        localStorage.removeItem(STORAGE_KEY_CONSENT);
        localStorage.removeItem(STORAGE_KEY_REPORT);
      } catch (e) {
        console.error(e);
      }
    }
  }, [answers, consent, aiReport]);

  useEffect(() => {
    const updatedScore = calculateFinancialHealthScore(answers, locale);
    setScoreResult(updatedScore);
  }, [answers, locale]);

  const handleAnswerChange = (field: keyof AssessmentAnswers, value: any) => {
    setAnswers((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleLoadExample = () => {
    const loaded = exampleAnswersData.answers as AssessmentAnswers;
    setAnswers(loaded);
    const calculated = calculateFinancialHealthScore(loaded, locale);
    setScoreResult(calculated);
  };

  const fetchAIReport = async (curAnswers: AssessmentAnswers, curScore: ScoreResult) => {
    setReportLoading(true);
    setReportError(null);

    try {
      const res = await fetch('/api/report/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: curAnswers,
          scoreResult: curScore,
          locale,
          consent: {
            advisorContact: Boolean(consent.advisorContact),
          },
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned error status ${res.status}`);
      }

      const data = await res.json();
      setAiReport(data);
    } catch (err: any) {
      console.error('Failed to generate report:', err);
      setReportError(err?.message || 'Report generation error');
    } finally {
      setReportLoading(false);
    }
  };

  const handleSubmitQuestionnaire = () => {
    const calculatedScore = calculateFinancialHealthScore(answers, locale);
    setScoreResult(calculatedScore);
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchAIReport(answers, calculatedScore);
  };

  const handleReset = () => {
    setAnswers(defaultAnswers);
    setIsSubmitted(false);
    setAiReport(null);
    setReportError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isEn = locale === 'en-US';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-[#0f4c81] selection:text-white pb-16">
      {/* Top Navigation */}
      <Navbar
        locale={locale}
        setLocale={setLocale}
        onReset={handleReset}
        onOpenDevPack={() => setDevPackOpen(true)}
        onLoadExample={handleLoadExample}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {!isSubmitted ? (
          /* Questionnaire Mode */
          <QuestionnaireForm
            questionnaire={questionnaire}
            answers={answers}
            onAnswerChange={handleAnswerChange}
            onSubmit={handleSubmitQuestionnaire}
            onLoadExample={handleLoadExample}
            locale={locale}
          />
        ) : (
          /* Results & Report View */
          <div className="space-y-8 max-w-5xl mx-auto">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <button
                onClick={() => setIsSubmitted(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-xs transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-[#0f4c81]" />
                <span>{isEn ? 'Edit Questionnaire Answers' : '返回修改问卷'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Start New Assessment' : '重新测评'}</span>
                </button>
              </div>
            </div>

            {/* 1. Score & 7-Dimension Dashboard */}
            <ScoreDashboard scoreResult={scoreResult} locale={locale} />

            {/* 2. AI Personalized Financial Health Report */}
            <ReportView
              report={aiReport}
              loading={reportLoading}
              error={reportError}
              locale={locale}
              consent={consent}
              onConsentChange={setConsent}
              onRegenerateReport={() => fetchAIReport(answers, scoreResult)}
              answers={answers}
              scoreResult={scoreResult}
            />
          </div>
        )}
      </main>

      {/* Dev Pack Spec Viewer Modal */}
      <DevPackModal
        isOpen={devPackOpen}
        onClose={() => setDevPackOpen(false)}
        locale={locale}
      />
    </div>
  );
}

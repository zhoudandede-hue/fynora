import React, { useState } from 'react';
import { AssessmentAnswers, QuestionnaireData, Locale } from '../types';
import { ChevronRight, ChevronLeft, CheckCircle2, ShieldAlert, Sparkles, DollarSign } from 'lucide-react';

interface QuestionnaireFormProps {
  questionnaire: QuestionnaireData;
  answers: AssessmentAnswers;
  onAnswerChange: (field: keyof AssessmentAnswers, value: any) => void;
  onSubmit: () => void;
  onLoadExample: () => void;
  locale: Locale;
}

export const QuestionnaireForm: React.FC<QuestionnaireFormProps> = ({
  questionnaire,
  answers,
  onAnswerChange,
  onSubmit,
  onLoadExample,
  locale,
}) => {
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const isEn = locale === 'en-US';

  const sections = questionnaire.sections;
  const currentSection = sections[currentSectionIndex];

  const currentQuestions = questionnaire.questions.filter(
    (q) => q.section === currentSection.id
  );

  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  const handleSingleSelect = (field: keyof AssessmentAnswers, value: any) => {
    onAnswerChange(field, value);
    setValidationMessage(null);
  };

  const handleMultiSelect = (
    field: keyof AssessmentAnswers,
    value: string,
    exclusiveValues: string[] = [],
    maxSelections?: number
  ) => {
    const currentList: string[] = (answers[field] as string[]) || [];

    if (exclusiveValues.includes(value)) {
      if (currentList.includes(value)) {
        onAnswerChange(field, []);
      } else {
        onAnswerChange(field, [value]);
      }
      setValidationMessage(null);
      return;
    }

    let updated = currentList.filter((v) => !exclusiveValues.includes(v));

    if (updated.includes(value)) {
      updated = updated.filter((v) => v !== value);
    } else {
      if (maxSelections && updated.length >= maxSelections) {
        return;
      }
      updated.push(value);
    }

    onAnswerChange(field, updated);
    setValidationMessage(null);
  };

  const handleCurrencyChange = (field: keyof AssessmentAnswers, valStr: string) => {
    const num = parseFloat(valStr);
    onAnswerChange(field, isNaN(num) ? 0 : num);
    setValidationMessage(null);
  };

  const isQuestionComplete = (q: QuestionnaireData['questions'][number]) => {
    if (!q.required) return true;
    const ans = answers[q.field];
    if (ans === undefined || ans === null) return false;
    if (Array.isArray(ans)) return ans.length > 0;
    if (typeof ans === 'number') return Number.isFinite(ans) && ans >= 0;
    if (typeof ans === 'string') return ans.trim().length > 0;
    return true;
  };

  const isSectionComplete = (secId: string) => {
    const questionsInSec = questionnaire.questions.filter((q) => q.section === secId);
    return questionsInSec.every(isQuestionComplete);
  };

  const completedQuestionCount = questionnaire.questions.filter(isQuestionComplete).length;
  const completionPercent = Math.round(
    (completedQuestionCount / questionnaire.questions.length) * 100
  );

  const handleNext = () => {
    const missingQuestions = currentQuestions.filter((q) => !isQuestionComplete(q));

    if (missingQuestions.length > 0) {
      const firstMissing = missingQuestions[0];
      setValidationMessage(
        isEn
          ? `Please answer ${missingQuestions.length} required question${missingQuestions.length > 1 ? 's' : ''} before continuing.`
          : `请先完成本部分的 ${missingQuestions.length} 个必填问题。`
      );
      document.getElementById(`question-${firstMissing.id}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      return;
    }

    setValidationMessage(null);
    if (currentSectionIndex < sections.length - 1) {
      setCurrentSectionIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onSubmit();
    }
  };

  const handlePrev = () => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Intro & Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 text-xs font-semibold bg-slate-100 text-[#0f4c81] rounded border border-slate-200">
                {isEn ? 'Assessment Questionnaire' : '家庭财务健康评估'}
              </span>
              <span className="text-xs text-slate-500">
                {isEn ? 'Anonymous & Confidential' : '无需注册 · 匿名测评'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {questionnaire.title}
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
              {questionnaire.description}
            </p>
          </div>

          <button
            onClick={onLoadExample}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg font-medium text-xs sm:text-sm shadow-xs transition-all shrink-0"
          >
            <Sparkles className="w-4 h-4 text-[#0f4c81]" />
            <span>{isEn ? 'Fill Test Data (1-Click)' : '一键填充测试数据'}</span>
          </button>
        </div>
      </div>

      {/* Progress & Section Tabs Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-600 px-1 font-medium">
          <span>
            {isEn ? `Section ${currentSectionIndex + 1} of ${sections.length}` : `第 ${currentSectionIndex + 1} / ${sections.length} 部分`}
          </span>
          <span className="font-semibold text-[#0f4c81]">
            {completionPercent}% {isEn ? 'Completed' : '已完成'}
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100" aria-label={isEn ? 'Questionnaire completion' : '问卷完成进度'}>
          <div
            className="h-full rounded-full bg-[#0f4c81] transition-all duration-300"
            style={{ width: `${completionPercent}%` }}
          />
        </div>

        {/* Section Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {sections.map((sec, idx) => {
            const isActive = idx === currentSectionIndex;
            const isDone = isSectionComplete(sec.id);

            return (
              <button
                key={sec.id}
                onClick={() => setCurrentSectionIndex(idx)}
                className={`p-2.5 rounded-lg border text-left transition-all relative flex flex-col justify-between ${
                  isActive
                    ? 'bg-[#0f4c81] border-[#0f4c81] text-white shadow-xs'
                    : isDone
                    ? 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-slate-200' : 'text-slate-500'}`}>
                    Sec {sec.id}
                  </span>
                  {isDone && <CheckCircle2 className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-300' : 'text-emerald-600'}`} />}
                </div>
                <div className="text-xs font-semibold truncate">
                  {sec.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Section Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[#0f4c81] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {currentSection.id}
            </span>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {currentSection.title}
            </h3>
          </div>
        </div>

        {/* Question Cards */}
        <div className="space-y-6">
          {currentQuestions.map((q) => {
            const currentVal = answers[q.field];

            return (
              <div id={`question-${q.id}`} key={q.id} className={`space-y-3 bg-slate-50 border rounded-lg p-5 ${validationMessage && !isQuestionComplete(q) ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200/80'}`}>
                <div className="flex items-start justify-between gap-3">
                  <label className="text-sm sm:text-base font-bold text-slate-900 flex items-start gap-2">
                    <span className="text-[#0f4c81] font-mono text-xs mt-0.5 font-bold">#{q.id}</span>
                    <span>{q.label}</span>
                  </label>
                  {q.required && (
                    <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                      {isEn ? 'Required' : '必填'}
                    </span>
                  )}
                </div>

                {/* Single Select */}
                {q.type === 'single_select' && q.options && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {q.options.map((opt) => {
                      const selected = currentVal === opt.value;
                      return (
                        <button
                          key={String(opt.value)}
                          type="button"
                          onClick={() => handleSingleSelect(q.field, opt.value)}
                          aria-pressed={selected}
                          className={`px-4 py-3 rounded-lg border text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between ${
                            selected
                              ? 'bg-[#0f4c81] text-white border-[#0f4c81] shadow-xs font-semibold'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <span>{opt.label}</span>
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              selected ? 'border-white bg-white/20' : 'border-slate-300'
                            }`}
                          >
                            {selected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Multi Select */}
                {q.type === 'multi_select' && q.options && (
                  <div className="space-y-2 pt-1">
                    {q.maxSelections && (
                      <p className="text-xs text-[#0f4c81] font-medium">
                        {isEn ? `* Select up to ${q.maxSelections} choices` : `* 最多可选择 ${q.maxSelections} 项`}
                      </p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt) => {
                        const selectedList = (currentVal as string[]) || [];
                        const selected = selectedList.includes(String(opt.value));
                        const exclusiveValues = q.validation?.exclusive_values || [];

                        return (
                          <button
                            key={String(opt.value)}
                            type="button"
                            onClick={() =>
                              handleMultiSelect(
                                q.field,
                                String(opt.value),
                                exclusiveValues,
                                q.maxSelections
                            )
                          }
                            aria-pressed={selected}
                            className={`px-4 py-3 rounded-lg border text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between ${
                              selected
                                ? 'bg-[#0f4c81] text-white border-[#0f4c81] shadow-xs font-semibold'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <span>{opt.label}</span>
                            <div
                              className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                selected ? 'border-white bg-white/20' : 'border-slate-300'
                              }`}
                            >
                              {selected && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Currency Input */}
                {q.type === 'currency' && (
                  <div className="pt-1">
                    <div className="relative max-w-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 font-bold">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <input
                        type="number"
                        min={q.min ?? 0}
                        value={currentVal !== undefined ? currentVal : ''}
                        onChange={(e) => handleCurrencyChange(q.field, e.target.value)}
                        placeholder="0"
                        className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-sm sm:text-base focus:outline-none focus:border-[#0f4c81] focus:ring-1 focus:ring-[#0f4c81]"
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {isEn ? 'Enter monthly amount in USD' : '请输入每月税后金额（美元 USD）'}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {validationMessage && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900" role="alert">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>{validationMessage}</span>
          </div>
        )}

        {/* Section Navigation Footer with ONE primary CTA */}
        <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentSectionIndex === 0}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg font-medium text-xs sm:text-sm transition-all ${
              currentSectionIndex === 0
                ? 'opacity-40 cursor-not-allowed text-slate-400 bg-slate-100 border border-slate-200'
                : 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{isEn ? 'Previous' : '上一页'}</span>
          </button>

          {/* Single Restrained Primary CTA */}
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 px-6 py-2.5 bg-[#0f4c81] hover:bg-[#0c3c66] text-white font-semibold text-xs sm:text-sm rounded-lg shadow-xs transition-all"
          >
            <span>
              {currentSectionIndex === sections.length - 1
                ? isEn ? 'Submit & Calculate Score' : '提交问卷并获取评估报告'
                : isEn ? 'Next Section' : '下一页'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

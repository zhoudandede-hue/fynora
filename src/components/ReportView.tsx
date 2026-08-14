import React, { useState } from 'react';
import { AIReport, Consent, Locale, AssessmentAnswers, ScoreResult } from '../types';
import {
  FileText, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck,
  Download, Printer, Copy, Sparkles, RefreshCw, UserCheck
} from 'lucide-react';

interface ReportViewProps {
  report: AIReport | null;
  loading: boolean;
  error: string | null;
  locale: Locale;
  consent: Consent;
  onConsentChange: (c: Consent) => void;
  onRegenerateReport: () => void;
  answers: AssessmentAnswers;
  scoreResult: ScoreResult;
}

export const ReportView: React.FC<ReportViewProps> = ({
  report,
  loading,
  error,
  locale,
  consent,
  onConsentChange,
  onRegenerateReport,
  answers,
  scoreResult,
}) => {
  const isEn = locale === 'en-US';
  const [copied, setCopied] = useState(false);

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-4 shadow-xs">
        <div className="w-10 h-10 border-3 border-[#0f4c81] border-t-transparent rounded-full animate-spin mx-auto" />
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-slate-900">
            {isEn ? 'AI Financial Wellness Report Generation...' : 'AI 大模型正在分析问卷与评分数据...'}
          </h3>
          <p className="text-xs text-slate-500">
            {isEn ? 'Synthesizing strengths, 30-day action steps, and 12-month goals' : '正在根据24项问卷回答与100分评分结果，生成定制化教育报告'}
          </p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="bg-white border border-rose-200 rounded-lg p-8 text-center space-y-4 shadow-xs">
        <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
        <h3 className="text-base font-bold text-slate-900">
          {isEn ? 'Report Generation Issue' : '生成报告时遇到问题'}
        </h3>
        <p className="text-xs text-slate-600">{error || (isEn ? 'Could not generate report' : '未能成功获取报告')}</p>
        <button
          onClick={onRegenerateReport}
          className="px-4 py-2 bg-[#0f4c81] hover:bg-[#0c3c66] text-white text-xs font-semibold rounded-lg shadow-xs"
        >
          {isEn ? 'Retry AI Report Generation' : '重新生成报告'}
        </button>
      </div>
    );
  }

  const handleCopySummary = () => {
    const text = `${report.reportTitle}\nScore: ${report.score} (${report.levelLabel})\nSummary: ${report.oneSentenceSummary}\n\nTop Action: ${report.actions30Days[0]?.action || ''}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJSON = () => {
    const payload = {
      assessmentId: 'family_financial_health_mvp',
      version: '1.0.0',
      locale,
      completedAt: new Date().toISOString(),
      consent,
      answers,
      scoreResult,
      aiReport: report,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financial_health_report_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 printable-area">
      {/* Action Header bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs no-print">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#0f4c81]" />
          <h3 className="font-bold text-sm text-slate-900">{isEn ? 'AI Health Report Actions' : '报告导出与操作'}</h3>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg transition-colors font-medium"
          >
            {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copied ? (isEn ? 'Copied' : '已复制摘要') : isEn ? 'Copy Summary' : '复制摘要'}</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg transition-colors font-medium"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>{isEn ? 'Print / Save PDF' : '打印 / 导出 PDF'}</span>
          </button>
          <button
            onClick={handleDownloadJSON}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0f4c81] hover:bg-[#0c3c66] text-white font-semibold rounded-lg transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isEn ? 'Download Data JSON' : '下载测评 JSON'}</span>
          </button>
        </div>
      </div>

      {/* Main Report Container */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-8 shadow-xs">
        {/* Title & Headline */}
        <div className="border-b border-slate-200 pb-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-slate-100 text-[#0f4c81] rounded border border-slate-200">
              {isEn ? 'AI Educational Wellness Report' : 'AI 家庭财务健康报告'}
            </span>
            <span className="text-xs text-slate-500 font-mono font-medium">
              {new Date().toLocaleDateString()}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {report.reportTitle}
          </h2>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-slate-800 text-sm font-semibold leading-relaxed">
            {report.oneSentenceSummary}
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {report.scoreExplanation}
          </p>
        </div>

        {/* Data Checks & Alerts */}
        {report.dataChecks && report.dataChecks.length > 0 && (
          <div className="bg-amber-50/80 border border-amber-200 rounded-lg p-4 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-700" />
              <span>{isEn ? 'Data Consistency Verification Note' : '需要核对或确认的数据'}</span>
            </h4>
            <ul className="text-xs text-slate-700 space-y-1 list-disc pl-5">
              {report.dataChecks.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {/* 1. Strengths (家庭优势) */}
        {report.strengths && report.strengths.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{isEn ? 'Household Financial Strengths' : '家庭财务优势（继续保持）'}</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {report.strengths.map((st, idx) => (
                <div key={idx} className="bg-emerald-50/50 border border-emerald-200 rounded-lg p-4 space-y-1">
                  <h4 className="text-sm font-bold text-emerald-900">{st.title}</h4>
                  <p className="text-xs text-slate-700 leading-relaxed">{st.evidence}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Priority Gaps (优先改善问题) */}
        {report.priorityGaps && report.priorityGaps.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>{isEn ? 'Priority Improvement Areas' : '优先改善关键缺口'}</span>
            </h3>

            <div className="space-y-3">
              {report.priorityGaps.map((gap, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-amber-100 text-amber-900 font-mono font-bold text-xs flex items-center justify-center border border-amber-200">
                      {gap.priority || idx + 1}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{gap.title}</h4>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong className="text-slate-900">{isEn ? 'Why it matters: ' : '重要性：'}</strong>
                    {gap.whyItMatters}
                  </p>
                  <p className="text-xs text-slate-500">
                    <strong className="text-slate-700">{isEn ? 'Evidence: ' : '依据：'}</strong>
                    {gap.evidence}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Next 30 Days Actions (未来30天行动) */}
        {report.actions30Days && report.actions30Days.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
              <Sparkles className="w-4 h-4 text-[#0f4c81]" />
              <span>{isEn ? 'Next 30-Day Action Plan' : '未来30天建议行动'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {report.actions30Days.map((act, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0f4c81] bg-slate-100 px-2 py-0.5 rounded border border-slate-200 inline-block">
                      {isEn ? `Step ${idx + 1}` : `步骤 ${idx + 1}`}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{act.action}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{act.reason}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-200 text-xs text-slate-800 font-medium">
                    <strong className="block text-[11px] text-slate-500 mb-0.5">{isEn ? 'First step:' : '简单开始方式：'}</strong>
                    {act.firstStep}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. 12-Month Goals (未来一年目标) */}
        {report.goals12Months && report.goals12Months.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
              <ArrowRight className="w-4 h-4 text-slate-700" />
              <span>{isEn ? '12-Month Key Financial Targets' : '未来一年财务目标'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {report.goals12Months.map((g, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
                  <h4 className="text-sm font-bold text-slate-900">{g.goal}</h4>
                  <p className="text-xs text-slate-600">
                    <strong className="text-slate-800">{isEn ? 'Measure: ' : '衡量标准：'}</strong>
                    {g.measure}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Questions for Professional Advisor */}
        {report.advisorQuestions && report.advisorQuestions.length > 0 && (
          <div className="space-y-4 bg-slate-50 border border-slate-200 rounded-lg p-5">
            <h3 className="text-sm font-bold text-[#0f4c81] flex items-center gap-2">
              <UserCheck className="w-4 h-4" />
              <span>{isEn ? 'Questions You Can Ask a Professional Advisor' : '未来咨询持牌专业人士时可询问的问题'}</span>
            </h3>
            <ul className="text-xs text-slate-700 space-y-2 list-disc pl-5">
              {report.advisorQuestions.map((q, idx) => (
                <li key={idx} className="leading-relaxed">{q}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Disclaimer */}
        <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-500 leading-relaxed italic">
          <strong>{isEn ? 'Educational Disclaimer: ' : '免责声明：'}</strong>
          {report.disclaimer}
        </div>
      </div>

      {/* Consent & Privacy Section */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-4 no-print">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>{isEn ? 'Privacy & Follow-up Preferences' : '隐私保护与授权管理'}</span>
        </h3>

        <div className="space-y-3 text-xs text-slate-700">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={consent.saveReport}
              onChange={(e) => onConsentChange({ ...consent, saveReport: e.target.checked })}
              className="mt-0.5 rounded border-slate-300 bg-white text-[#0f4c81] focus:ring-[#0f4c81]"
            />
            <span>
              <strong className="text-slate-900">{isEn ? 'Save report data in local browser storage' : '在本地浏览器中保存我的测评与报告'}</strong>
              <br />
              <span className="text-slate-500 text-[11px]">
                {isEn ? 'Allows you to review this result when returning later.' : '仅保存在您本机的 localStorage 中，方便下次返回查看。'}
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={consent.advisorContact}
              onChange={(e) => onConsentChange({ ...consent, advisorContact: e.target.checked })}
              className="mt-0.5 rounded border-slate-300 bg-white text-[#0f4c81] focus:ring-[#0f4c81]"
            />
            <span>
              <strong className="text-slate-900">{isEn ? 'Allow licensed professional advisor review' : '允许持牌顾问联系协助核对报告'}</strong>
              <br />
              <span className="text-slate-500 text-[11px]">
                {isEn ? 'Optional. We do not sell or share data without consent.' : '可选。默认匿名，仅在您主动选勾时开启合作顾问沟通入口。'}
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={consent.marketing}
              onChange={(e) => onConsentChange({ ...consent, marketing: e.target.checked })}
              className="mt-0.5 rounded border-slate-300 bg-white text-[#0f4c81] focus:ring-[#0f4c81]"
            />
            <span>
              <strong className="text-slate-900">{isEn ? 'Receive monthly financial wellness updates' : '同意接收月度财务教育与规则更新'}</strong>
              <br />
              <span className="text-slate-500 text-[11px]">
                {isEn ? 'Educational emails regarding family budget and protection updates.' : '接收关乎家庭现金流及债务优化的教育资讯。'}
              </span>
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};

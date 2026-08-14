import React, { useState } from 'react';
import { Locale } from '../types';
import { X, FileCode, CheckCircle2, Copy, Download } from 'lucide-react';
import zhCNQuestionnaire from '../data/questionnaire.zh-CN.json';
import enUSQuestionnaire from '../data/questionnaire.en-US.json';
import exampleAnswers from '../data/example.answers.json';

interface DevPackModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
}

export const DevPackModal: React.FC<DevPackModalProps> = ({ isOpen, onClose, locale }) => {
  const [activeTab, setActiveTab] = useState<'zh' | 'en' | 'schema' | 'example' | 'scoring' | 'prompt'>('zh');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const answersSchema = {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "title": "Family Financial Health Assessment Answers",
    "type": "object",
    "required": ["assessmentId", "version", "locale", "answers"],
    "properties": {
      "assessmentId": { "const": "family_financial_health_mvp" },
      "version": { "type": "string" },
      "locale": { "enum": ["zh-CN", "en-US"] },
      "currency": { "const": "USD" },
      "answers": {
        "type": "object",
        "required": [
          "household_stage", "income_contributors", "top_financial_concerns",
          "financial_understanding", "financial_control", "unexpected_event_preparedness",
          "future_financial_confidence", "income_interruption_months", "monthly_net_income",
          "monthly_total_expenses", "monthly_surplus_band", "expense_tracking",
          "emergency_fund_months", "emergency_1000_response", "debt_types",
          "debt_payment_to_income", "high_interest_debt_status", "debt_payoff_plan",
          "life_insurance_status", "survivor_support_duration", "income_protection_status",
          "estate_protection_items", "savings_investment_rate", "planning_maturity"
        ]
      }
    }
  };

  const scoringSpecText = `# 100分评分规则

## 总分结构
- 财务理解与控制 (10分): Q4, Q5
- 现金流与预算 (20分): Q9+Q10 衍生结余率, Q11, Q12, Q14
- 应急与财务韧性 (15分): Q6, Q7, Q8, Q13
- 债务健康 (15分): Q15 衍生债务结构, Q16, Q17, Q18
- 保险与收入保护 (15分): Q19, Q20, Q21
- 储蓄与规划成熟度 (20分): Q23, Q24
- 受益人、遗嘱与基础传承 (5分): Q22

## 等级划分
- 80—100分: 财务基础稳健 (strong)
- 60—79分: 正在建立，仍有明显缺口 (developing)
- 40—59分: 财务抗风险能力较弱 (vulnerable)
- 0—39分: 优先处理关键风险 (urgent)`;

  const promptText = `## AI 报告生成 Prompt 摘要

系统定位：家庭财务健康教育助手
限制条件：
1. 使用输入 locale 决定语言 (zh-CN / en-US)
2. 不推荐具体股票、基金、保险产品或机构
3. 提示词严禁制造恐吓与强迫销售
4. 输出 30 天可执行小步切入动作及 12 个月财务目标`;

  let currentContent = '';
  if (activeTab === 'zh') currentContent = JSON.stringify(zhCNQuestionnaire, null, 2);
  else if (activeTab === 'en') currentContent = JSON.stringify(enUSQuestionnaire, null, 2);
  else if (activeTab === 'schema') currentContent = JSON.stringify(answersSchema, null, 2);
  else if (activeTab === 'example') currentContent = JSON.stringify(exampleAnswers, null, 2);
  else if (activeTab === 'scoring') currentContent = scoringSpecText;
  else if (activeTab === 'prompt') currentContent = promptText;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filename = `${activeTab}_spec.json`;
    const blob = new Blob([currentContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-lg w-full max-w-4xl max-h-[85vh] flex flex-col shadow-xl text-slate-800">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-[#0f4c81]" />
            <h3 className="font-semibold text-base text-slate-900">
              {locale === 'en-US' ? 'MVP Dev Pack Specifications & Files' : '开发包规范文件预览'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-2 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => setActiveTab('zh')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
              activeTab === 'zh' ? 'bg-[#0f4c81] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            zh-CN Questionnaire
          </button>
          <button
            onClick={() => setActiveTab('en')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
              activeTab === 'en' ? 'bg-[#0f4c81] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            en-US Questionnaire
          </button>
          <button
            onClick={() => setActiveTab('schema')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
              activeTab === 'schema' ? 'bg-[#0f4c81] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            answers.schema.json
          </button>
          <button
            onClick={() => setActiveTab('example')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
              activeTab === 'example' ? 'bg-[#0f4c81] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            example.answers.json
          </button>
          <button
            onClick={() => setActiveTab('scoring')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
              activeTab === 'scoring' ? 'bg-[#0f4c81] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Scoring Spec
          </button>
          <button
            onClick={() => setActiveTab('prompt')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
              activeTab === 'prompt' ? 'bg-[#0f4c81] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            AI Prompt Spec
          </button>
        </div>

        {/* Content Viewer */}
        <div className="p-6 overflow-y-auto flex-1 font-mono text-xs text-slate-800 bg-slate-50 border-b border-slate-200">
          <pre className="whitespace-pre-wrap">{currentContent}</pre>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3 flex items-center justify-between bg-white text-xs">
          <span className="text-slate-500 font-medium">
            {locale === 'en-US' ? 'Standard 24-Question Schema & Scoring Engine' : '已符合生产规范的纯标准代码及 Schema'}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg transition-colors font-medium"
            >
              {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
              <span>{copied ? (locale === 'en-US' ? 'Copied' : '已复制') : locale === 'en-US' ? 'Copy Content' : '复制内容'}</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0f4c81] hover:bg-[#0c3c66] text-white font-semibold rounded-lg transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{locale === 'en-US' ? 'Download JSON' : '下载 JSON'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

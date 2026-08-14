import React from 'react';
import { Locale } from '../types';
import { ShieldCheck, Code2, RotateCcw, Sparkles } from 'lucide-react';

interface NavbarProps {
  locale: Locale;
  setLocale: (l: Locale) => void;
  onReset: () => void;
  onOpenDevPack: () => void;
  onLoadExample: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  locale,
  setLocale,
  onReset,
  onOpenDevPack,
  onLoadExample,
}) => {
  const isEn = locale === 'en-US';

  return (
    <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200 text-slate-900 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0f4c81] flex items-center justify-center text-white font-bold text-base shrink-0 shadow-xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base sm:text-lg tracking-tight text-slate-900">
                {isEn ? 'Fynora Financial Health MVP' : 'Fynora 家庭财务健康评估'}
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-semibold bg-slate-100 text-slate-600 rounded-md border border-slate-200">
                v1.0.0
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              {isEn ? '24-Question Screener · 100-Pt Multi-Dimension Scoring · AI Wellness Report' : '24题全方位筛查 · 100分量化评估 · AI家庭财务报告'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Load Demo Data Button */}
          <button
            onClick={onLoadExample}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
            title={isEn ? 'Load pre-filled sample assessment' : '一键载入测试示例数据'}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#0f4c81]" />
            <span>{isEn ? 'Load Sample Data' : '载入示例数据'}</span>
          </button>

          {/* Dev Pack Spec Viewer */}
          <button
            onClick={onOpenDevPack}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
            title={isEn ? 'View MVP Dev Pack Specs' : '查看开发包规范与JSON'}
          >
            <Code2 className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">{isEn ? 'Dev Pack Specs' : '开发包文档'}</span>
          </button>

          {/* Language Switcher */}
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
            <button
              onClick={() => setLocale('zh-CN')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                locale === 'zh-CN'
                  ? 'bg-[#0f4c81] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              中文
            </button>
            <button
              onClick={() => setLocale('en-US')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                locale === 'en-US'
                  ? 'bg-[#0f4c81] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
          </div>

          {/* Reset Test */}
          <button
            onClick={onReset}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            title={isEn ? 'Reset Assessment' : '重新测评'}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

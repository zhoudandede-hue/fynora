import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const PORT = 3000;

function generateFallbackReport(answers: any, scoreResult: any, locale: string = 'zh-CN') {
  const isEn = locale === 'en-US';
  const score = scoreResult.totalScore || 60;
  const level = scoreResult.level || 'developing';
  const levelLabel = scoreResult.levelLabel || (isEn ? 'Good progress with important gaps' : '正在建立，仍有明显缺口');
  const flags: string[] = scoreResult.flags || [];

  const strengths = [];
  if ((answers.financial_understanding || 0) >= 2) {
    strengths.push({
      title: isEn ? 'Clear Financial Understanding' : '具备基本财务知情度',
      evidence: isEn ? 'Demonstrates active awareness of household cash flow and obligations.' : '对家庭日常收入、支出及主要负债有清晰了解。'
    });
  }
  if ((answers.expense_tracking || 0) >= 2) {
    strengths.push({
      title: isEn ? 'Habitual Spending Oversight' : '保持支出跟踪习惯',
      evidence: isEn ? 'Regularly monitors bank transactions or maintains periodic budget reviews.' : '能够定期核查账单或通过表格/App进行费用盘点。'
    });
  }
  if (strengths.length < 2) {
    strengths.push({
      title: isEn ? 'Proactive Assessment Engagement' : '主动进行财务健康梳理',
      evidence: isEn ? 'Taking steps to evaluate current preparedness provides a strong foundation for improvement.' : '主动完成24项财务健康评估，迈出建立稳健财务体系的关键第一步。'
    });
  }

  const priorityGaps = [];
  if (flags.includes('negative_cash_flow')) {
    priorityGaps.push({
      priority: 1,
      title: isEn ? 'Negative Monthly Cash Flow' : '月度现金流出现缺口',
      whyItMatters: isEn ? 'Expenses exceed income, eroding savings or accumulating high-cost debt.' : '月度支出大于收入，持续下去会导致储蓄消耗或不得不通过债务维系。',
      evidence: isEn ? 'Monthly expenses exceed total net income.' : '每月总支出高于税后净收入。'
    });
  }
  if (flags.includes('low_emergency_fund')) {
    priorityGaps.push({
      priority: priorityGaps.length + 1,
      title: isEn ? 'Insufficient Emergency Fund' : '应急资金储备不足',
      whyItMatters: isEn ? 'Without 3-6 months of reserves, sudden events force costly borrowing.' : '缺乏3—6个月缓冲资金，遇到突发失业或医疗事件时财务抗风险能力较弱。',
      evidence: isEn ? 'Emergency savings cover less than 1 month of essential expenses.' : '应急资金仅能维持少于1个月的必要生活开支。'
    });
  }
  if (flags.includes('high_interest_debt_pressure')) {
    priorityGaps.push({
      priority: priorityGaps.length + 1,
      title: isEn ? 'High-Interest Debt Accumulation' : '存在高息债务还款压力',
      whyItMatters: isEn ? 'Interest rates above 10% compound rapidly and reduce discretionary savings.' : '年利率超过10%的高息负债（如信用卡滚利）利息成本高，会严重挤占储蓄空间。',
      evidence: isEn ? 'High-interest debt balance is increasing or paying minimum only.' : '高息负债余额仍在增加或仅能维持最低还款。'
    });
  }
  if (priorityGaps.length === 0) {
    priorityGaps.push({
      priority: 1,
      title: isEn ? 'Insurance & Income Protection Gap' : '收入中断与保险保障缺口',
      whyItMatters: isEn ? 'Comprehensive risk coverage ensures long-term goals remain intact during crises.' : '若主要收入者遇到意外或健康变故，家庭生活质量与既定目标易受冲击。',
      evidence: isEn ? 'Personal life insurance or disability income coverage is missing or unverified.' : '个人寿险或伤残收入保障不足或缺乏具体定期复查。'
    });
  }

  const actions30Days = [
    {
      action: isEn ? 'Build a 30-Day Liquid Buffer' : '建立30天现金隔离账户',
      reason: isEn ? 'Immediate liquid cash prevents small emergencies from causing new high-interest debt.' : '隔离一笔小额流动现金，可避免突发小额支出迫使使用信用卡分期或借款。',
      firstStep: isEn ? 'Transfer $500–$1,000 to a separate high-yield savings account.' : '将一笔500-1,000美元的储备金存入独立的高收益活期账户。'
    },
    {
      action: isEn ? 'Audit Essential vs. Discretionary Spending' : '梳理每月刚性开支与弹性开支',
      reason: isEn ? 'Knowing non-negotiable costs helps establish the exact 3-month target reserve.' : '厘清基本生活刚性支出，才能精准计算出家庭3个月应急资金的实际目标数额。',
      firstStep: isEn ? 'List housing, food, utilities, and mandatory debt for the past 60 days.' : '整理过去60天内住房、伙食、水电及最低还款等必开支清单。'
    }
  ];

  const goals12Months = [
    {
      goal: isEn ? 'Accumulate 3 Months of Living Expenses' : '储备满3个月必要开支的应急资金',
      measure: isEn ? 'Emergency fund reaches 3x monthly essential expenditure target.' : '独立应急储备账户总额达到每月刚性总支出的3倍。'
    },
    {
      goal: isEn ? 'Pay Off High-Interest Revolving Balances' : '清偿利率超过10%的循环消费债务',
      measure: isEn ? 'Credit card balances and high-interest loans reduced to zero.' : '信用卡余额及高息个人贷款还款完毕，余额归零。'
    }
  ];

  const advisorQuestions = [
    isEn ? 'What level of term life coverage matches my remaining mortgage and child dependency timeline?' : '根据家庭现有的房贷余额和孩子抚养年限，配置多少保额的定期寿险比较合理？',
    isEn ? 'How can I optimize our household debt payoff order using the avalanche or snowball method?' : '针对目前的债务组合，采用雪崩法（按利率）还是滚雪球法（按余额）能够更快清理债务？',
    isEn ? 'What options exist for income protection if employer benefits are limited?' : '如果雇主提供的短期伤残福利有限，补充商业收入中断保障的成本和考量有哪些？'
  ];

  const dataChecks = [];
  if (flags.includes('cash_flow_mismatch')) {
    dataChecks.push(
      isEn
        ? 'Please cross-check monthly net income and expenses against your remaining monthly surplus answer for consistency.'
        : '提示：您的每月税后收入减去支出得出的结余率，与您所选的“每月通常剩余区间”存在一定偏差，建议核对账单数字。'
    );
  }

  return {
    reportTitle: isEn ? 'Family Financial Health Assessment Report' : '家庭财务健康评估报告',
    score,
    level,
    levelLabel,
    oneSentenceSummary: isEn
      ? 'Your cash flow and planning foundation are active, but strengthening emergency reserves and risk protection is critical for long-term stability.'
      : '您的家庭现金流基本能够运转，但在应急储备和风险保障维度仍存在提升空间，需优先加固财务防线。',
    scoreExplanation: isEn
      ? 'This score reflects your current financial foundation and readiness. It is not a credit score or investment rating.'
      : '该分数反映您家庭当前的财务基础与抗风险准备程度，仅用于教育性健康梳理，非信用评分或财富等级。',
    strengths,
    priorityGaps,
    actions30Days,
    goals12Months,
    advisorQuestions,
    dataChecks,
    disclaimer: isEn
      ? 'This report is generated for educational financial wellness assessment only and does not constitute investment, insurance, tax, or legal advice.'
      : '本报告仅用于财务健康教育梳理，不构成任何投资、保险、税务或法律建议。'
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.post('/api/report/generate', async (req, res) => {
    const { answers, scoreResult, locale = 'zh-CN', consent = {} } = req.body || {};

    if (!answers || !scoreResult) {
      return res.status(400).json({ error: 'Missing answers or scoreResult in request body' });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      console.log('Gemini API key not configured or set to placeholder. Using deterministic fallback report.');
      const fallbackReport = generateFallbackReport(answers, scoreResult, locale);
      return res.json(fallbackReport);
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const systemInstruction = `你是一名“家庭财务健康教育助手”。你的任务是根据用户提交的家庭财务问卷、评分结果和风险标记，生成清晰、克制、可执行的教育性报告。

你不是用户的律师、会计师、税务师、保险代理人、投资顾问或证券经纪人。你不得推荐具体证券、基金、保险公司、保险产品、贷款产品或承诺收益。你不得制造恐惧、羞辱用户或使用强迫销售语言。

工作原则：
1. 使用输入中的 locale 决定输出语言（zh-CN 为简体中文，en-US 为美式英语）。
2. 只使用输入数据，不猜测用户未提供的信息。
3. 把总分解释为“当前财务基础与准备程度”，不要解释为信用分、投资能力或财富高低。
4. 建议优先顺序：先处理负现金流/基本生活稳定 -> 再处理应急资金与高息债务 -> 再处理收入中断与保险保障 -> 再处理储蓄、退休与长期目标。
5. 每条建议必须具体、温和、可执行。
6. 30天行动建议最多3条，每条都要包含: action (做什么), reason (为什么), firstStep (简单开始方式)。
7. 不要因为收入低、单身、单收入或家庭结构而批评用户。
8. 当资料互相矛盾或不足时，明确在 dataChecks 写“需要核对”。
9. 涉及税务、法律、保险需求分析或投资配置时，提醒用户咨询适当持牌专业人士。
10. 不要把咨询入口写成推销。只有当输入中 consent.advisorContact=true 时，才可以在结尾写“可以与持牌专业人士进一步核对”。

必须只输出 JSON 对象，遵循以下 schema：
{
  "reportTitle": "string",
  "score": number,
  "level": "urgent | vulnerable | developing | strong",
  "levelLabel": "string",
  "oneSentenceSummary": "string",
  "scoreExplanation": "string",
  "strengths": [ { "title": "string", "evidence": "string" } ],
  "priorityGaps": [ { "priority": number, "title": "string", "whyItMatters": "string", "evidence": "string" } ],
  "actions30Days": [ { "action": "string", "reason": "string", "firstStep": "string" } ],
  "goals12Months": [ { "goal": "string", "measure": "string" } ],
  "advisorQuestions": [ "string" ],
  "dataChecks": [ "string" ],
  "disclaimer": "string"
}`;

      const userPrompt = JSON.stringify({
        assessment: answers,
        scoreResult,
        locale,
        consent: {
          advisorContact: Boolean(consent.advisorContact)
        }
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          temperature: 0.3
        }
      });

      const rawText = response.text || '';
      let cleanText = rawText.trim();
      if (cleanText.startsWith('```json')) {
        cleanText = cleanText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanText.startsWith('```')) {
        cleanText = cleanText.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      const parsedReport = JSON.parse(cleanText);
      return res.json(parsedReport);
    } catch (err: any) {
      console.error('Error generating AI report with Gemini:', err?.message || err);
      const fallbackReport = generateFallbackReport(answers, scoreResult, locale);
      return res.json(fallbackReport);
    }
  });

  // Vite Middleware or Static Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

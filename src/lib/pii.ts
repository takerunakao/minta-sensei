import { chat } from "./llm";

const EMAIL_RE =
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE =
  /(?:\+?\d{1,3}[-.\s]?)?(?:\d{2,4}[-.\s]?){2,4}\d{2,4}/g;
const URL_RE = /https?:\/\/[^\s]+/gi;

export function regexRedact(text: string): string {
  return text
    .replace(EMAIL_RE, "[メールアドレス]")
    .replace(URL_RE, "[URL]")
    .replace(PHONE_RE, "[電話番号]");
}

export interface AnalysisResult {
  category: string;
  topic_summary: string;
  answer_summary: string;
  contains_pii: boolean;
}

const ANALYZER_INSTRUCTION = `あなたは質問・回答の分析担当です。個人情報を除去したメタデータだけを JSON で返してください。

## 出力形式（この JSON のみ、説明文不要）
{
  "category": "技術カテゴリ（例: Next.js, AI, web3）",
  "topic_summary": "質問の要約（PII除去済・50字以内）",
  "answer_summary": "回答の要約（PII除去済・80字以内）",
  "contains_pii": true または false
}

## PII 除去ルール
- 氏名・学校名・住所・メール・電話・SNS ID・学籍番号などは要約に含めない
- 元の質問・回答の全文は保存しない`;

export async function analyzeQa(
  question: string,
  answer: string,
): Promise<AnalysisResult> {
  const redactedQ = regexRedact(question);
  const redactedA = regexRedact(answer);

  const raw = await chat(
    ANALYZER_INSTRUCTION,
    `## 質問（一次フィルタ済）
${redactedQ}

## 回答（一次フィルタ済）
${redactedA}`,
    { json: true },
  );

  const parsed = JSON.parse(raw) as AnalysisResult;
  return {
    category: String(parsed.category ?? "その他").slice(0, 100),
    topic_summary: String(parsed.topic_summary ?? "（要約なし）").slice(
      0,
      200,
    ),
    answer_summary: String(parsed.answer_summary ?? "（要約なし）").slice(
      0,
      300,
    ),
    contains_pii: Boolean(parsed.contains_pii),
  };
}

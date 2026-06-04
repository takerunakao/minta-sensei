import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";

export const GEMINI_MODEL = "gemini-2.5-flash";
const OPENAI_MODEL = "gpt-4o-mini";

const PLACEHOLDER_KEYS = new Set([
  "your_gemini_api_key_here",
  "",
]);

function getGeminiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || PLACEHOLDER_KEYS.has(key)) return undefined;
  return key;
}

export function getGeminiKeyHint(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw) return "GEMINI_API_KEY の行がありません";
  if (PLACEHOLDER_KEYS.has(raw)) {
    return "GEMINI_API_KEY が雛形のままです。.env.local を保存して dev サーバーを再起動してください";
  }
  if (!raw.startsWith("AIza") && !raw.startsWith("AQ.")) {
    return "キーの形式が想定と異なります。https://aistudio.google.com/apikey で作成したキーか確認してください";
  }
  return null;
}

function getOpenAIKey(): string | undefined {
  const key = process.env.OPENAI_API_KEY?.trim();
  return key && !key.startsWith("sk-proj-xxx") ? key : undefined;
}

export function getActiveProvider(): "gemini" | "openai" | null {
  if (getGeminiKey()) return "gemini";
  if (getOpenAIKey()) return "openai";
  return null;
}

export async function chat(
  system: string,
  user: string,
  options?: { json?: boolean },
): Promise<string> {
  const provider = getActiveProvider();
  if (!provider) {
    throw new Error(
      "AI API キーが未設定です。.env.local に GEMINI_API_KEY または OPENAI_API_KEY を設定してください。",
    );
  }

  if (provider === "gemini") {
    const genAI = new GoogleGenerativeAI(getGeminiKey()!);
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      systemInstruction: system,
      generationConfig: options?.json
        ? { responseMimeType: "application/json" }
        : undefined,
    });
    const result = await model.generateContent(user);
    return result.response.text();
  }

  const openai = new OpenAI({ apiKey: getOpenAIKey() });
  const response = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    ...(options?.json ? { response_format: { type: "json_object" } } : {}),
  });
  const text = response.choices[0]?.message?.content;
  if (!text) throw new Error("OpenAI から空の応答が返りました");
  return text;
}

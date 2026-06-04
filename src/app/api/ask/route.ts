import { NextRequest, NextResponse } from "next/server";
import { chat, getActiveProvider, getGeminiKeyHint } from "@/lib/llm";
import { MINTA_SYSTEM_PROMPT } from "@/lib/minta";
import { analyzeQa } from "@/lib/pii";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

const MAX_QUESTION_LENGTH = 2000;

export async function POST(request: NextRequest) {
  try {
    if (!getActiveProvider()) {
      const hint = getGeminiKeyHint();
      return NextResponse.json(
        {
          error: hint
            ? `AI API キーが未設定です（${hint}）`
            : "AI API キーが未設定です。.env.local に GEMINI_API_KEY を設定し、npm run dev を再起動してください",
        },
        { status: 500 },
      );
    }

    const body = (await request.json()) as { question?: string };
    const question = body.question?.trim();
    if (!question) {
      return NextResponse.json(
        { error: "質問を入力してください" },
        { status: 400 },
      );
    }
    if (question.length > MAX_QUESTION_LENGTH) {
      return NextResponse.json(
        { error: `質問は ${MAX_QUESTION_LENGTH} 文字以内にしてください` },
        { status: 400 },
      );
    }

    const answer = await chat(MINTA_SYSTEM_PROMPT, question);

    let saved = false;
    if (isSupabaseConfigured()) {
      const meta = await analyzeQa(question, answer);
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from("qa_logs").insert({
        category: meta.category,
        topic_summary: meta.topic_summary,
        answer_summary: meta.answer_summary,
        question_char_count: question.length,
        answer_char_count: answer.length,
        contains_pii: meta.contains_pii,
      });
      if (error) {
        console.error("Supabase insert error:", error.message);
      } else {
        saved = true;
      }
    }

    return NextResponse.json({ answer, saved });
  } catch (err) {
    console.error("ask API error:", err);
    return NextResponse.json(
      { error: "minta先生からの回答取得に失敗しました" },
      { status: 500 },
    );
  }
}

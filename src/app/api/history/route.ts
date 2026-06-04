import { NextResponse } from "next/server";
import {
  getSupabaseAnon,
  isSupabaseConfigured,
  type QaLog,
} from "@/lib/supabase";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      logs: [] as QaLog[],
    });
  }

  try {
    const supabase = getSupabaseAnon();
    const { data, error } = await supabase
      .from("qa_logs")
      .select(
        "id, category, topic_summary, answer_summary, question_char_count, answer_char_count, contains_pii, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      console.error("history fetch error:", error.message);
      return NextResponse.json(
        { configured: true, logs: [], error: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      configured: true,
      logs: (data ?? []) as QaLog[],
    });
  } catch (err) {
    console.error("history API error:", err);
    return NextResponse.json(
      { configured: true, logs: [], error: "履歴の取得に失敗しました" },
      { status: 500 },
    );
  }
}

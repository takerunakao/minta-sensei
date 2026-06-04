"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import type { QaLog } from "@/lib/supabase";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<QaLog[]>([]);
  const [supabaseConfigured, setSupabaseConfigured] = useState<boolean | null>(
    null,
  );

  const loadHistory = useCallback(async () => {
    const res = await fetch("/api/history");
    const data = await res.json();
    setSupabaseConfigured(data.configured);
    setLogs(data.logs ?? []);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;

    setLoading(true);
    setError(null);
    setAnswer(null);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "minta先生からの回答取得に失敗しました");
        return;
      }
      setAnswer(data.answer);
      if (data.saved) await loadHistory();
    } catch {
      setError("minta先生からの回答取得に失敗しました");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-rose-50 text-zinc-900">
      <header className="border-b border-rose-100 bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 py-6">
          <p className="text-sm font-medium text-rose-600">web3・AI概論 ハンズオン</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            教えて、minta先生
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Gemini API で質問に答えます。個人情報は DB に保存しません（Step 3 で分析メタのみ蓄積）。
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-8">
        <section className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <label htmlFor="question" className="block text-sm font-medium">
              質問を入力
            </label>
            <textarea
              id="question"
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="例: プロンプトエンジニアリングって何ですか？"
              className="w-full resize-y rounded-xl border border-rose-200 px-4 py-3 text-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="rounded-xl bg-rose-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "考え中…" : "minta先生に聞く"}
            </button>
          </form>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {answer && (
            <div className="mt-6 rounded-xl bg-rose-50/80 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-rose-600">
                minta先生の回答
              </p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{answer}</p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">みんなの質問傾向</h2>
          {supabaseConfigured === false && (
            <p className="mt-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Supabase未設定 — Step 3 で DB を繋ぐと、ここに履歴（PII 除去済みの分析メタ）が表示されます。
            </p>
          )}
          {supabaseConfigured && logs.length === 0 && (
            <p className="mt-3 text-sm text-zinc-500">
              まだ履歴がありません。質問を送ると分析メタが蓄積されます。
            </p>
          )}
          <ul className="mt-4 space-y-3">
            {logs.map((log) => (
              <li
                key={log.id}
                className="rounded-xl border border-rose-50 bg-rose-50/40 px-4 py-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                    {log.category}
                  </span>
                  {log.contains_pii && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs text-amber-800">
                      PII検出あり
                    </span>
                  )}
                  <time className="text-xs text-zinc-500">
                    {new Date(log.created_at).toLocaleString("ja-JP")}
                  </time>
                </div>
                <p className="mt-2 text-sm font-medium">{log.topic_summary}</p>
                <p className="mt-1 text-xs text-zinc-600">{log.answer_summary}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

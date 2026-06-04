import { createClient, SupabaseClient } from "@supabase/supabase-js";

export interface QaLog {
  id: string;
  category: string;
  topic_summary: string;
  answer_summary: string;
  question_char_count: number;
  answer_char_count: number;
  contains_pii: boolean;
  created_at: string;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    url &&
      anon &&
      serviceKey &&
      !url.includes("xxxxxxxx") &&
      !anon.includes("xxxxxxxx") &&
      !serviceKey.includes("xxxxxxxx"),
  );
}

let adminClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase が未設定です");
  }
  if (!adminClient) {
    adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );
  }
  return adminClient;
}

export function getSupabaseAnon(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anon) {
    throw new Error("Supabase anon 設定がありません");
  }
  return createClient(url, anon);
}

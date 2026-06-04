# 教えて、minta先生

[ハンズオン教材](https://web3ai-gairon.github.io/pub-docs/hands-on-db-api-sample/index.html)（DB連携・API連携）用の Next.js サンプルアプリです。

## 進め方

| Step | 内容 | このリポジトリでの作業 |
|------|------|------------------------|
| **1** | ローカルで動かす | `.env.local` に `GEMINI_API_KEY` → `npm run dev` |
| **2** | Vercel にデプロイ | GitHub push → Vercel Import |
| **3** | Supabase を繋ぐ | `assets/supabase-schema.sql` を SQL Editor で実行 |

## Step 1（いまここ）

```bash
cp .env.local.example .env.local
# .env.local を開き GEMINI_API_KEY を設定（チャットに貼らない）
npm install
npm run dev
```

http://localhost:3000 で質問 → minta先生が答えれば Step 1 完了。

## 環境変数

`.env.local.example` を参照。Supabase は Step 3 まで未設定で OK。

## ライセンス

教材本体: [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)

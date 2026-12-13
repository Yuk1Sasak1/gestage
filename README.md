# GESTAGE

**伝えるを、もっと自由に。**

ジェスチャーと音声によるスライド操作、聴講者とのリアルタイム連携を備えたプレゼンテーション支援Webアプリ。

**公開サイト：[gestage.pages.dev](https://gestage.pages.dev)**

## 開発背景

ハッカソンでのプレゼンテーション支援アプリ開発をきっかけに、実際に利用できるサービスを目指して個人で再構築しました。発表者がPCの操作に気を取られず説明に集中できること、聴講者が発表に参加できることを重視しています。

## 主な機能

| 発表者 | 聴講者 |
| --- | --- |
| PDFの登録・保存・再利用 | QRコード・6桁コードでゲスト参加 |
| 手のスワイプによるページ切り替え | スライド閲覧・発表ページ情報の同期 |
| 指先ポインター | いいね・拍手 |
| 音声トリガーによる拡大・下線 | ブックマーク |
| 演出ルールの編集 | 発表終了後の許可されたページの閲覧 |
| 終了後の公開範囲の設定 | アカウント登録不要の参加 |

## システム構成

```mermaid
flowchart LR
    Host["発表者 PC"] --> Web["Cloudflare Pages / React + TypeScript"]
    Guest["聴講者 PC・スマホ"] --> Web
    Web --> PDF["PDF.js"]
    Web --> Hand["MediaPipe / ブラウザ内手指認識"]
    Web --> Voice["Web Speech API"]
    Web --> Auth["Supabase Auth"]
    Web --> DB["PostgreSQL / RLS・RPC"]
    Web --> Storage["Supabase Storage / 非公開バケット"]
    Web <--> RT["Supabase Realtime"]
    Web --> Bot["Cloudflare Turnstile"]
    Auth --> Google["Google OAuth"]
    Bot -. "トークン検証" .-> Auth
```

本番環境ではCloudflare PagesとSupabaseを利用しています。リポジトリ内のFastAPIは開発初期のヘルスチェック用であり、本番の主要機能は依存していません。

## 技術選定

| 技術 | 採用理由 |
| --- | --- |
| React / TypeScript / Vite | 型安全性と画面・状態管理、迅速な開発 |
| Tailwind CSS / shadcn/ui | 一貫したUIの構築 |
| PDF.js | ブラウザ内でのPDF描画と文字領域抽出 |
| MediaPipe Hand Landmarker | カメラ映像から手指の位置を推定 |
| Web Speech API | 音声トリガーによる演出 |
| Supabase | 認証・PostgreSQL・Storage・Realtimeの統合 |
| Cloudflare Pages / Turnstile | HTTPS配信、自動デプロイ、ボット対策 |
| Docker Compose / GitHub Actions | 開発環境の再現性と変更時の自動検査 |

## 技術的な工夫

- ジェスチャー：直近700msの手の移動履歴、クールダウン、静止判定を用いて誤操作を抑制。推論頻度を制限し、停止時にカメラを解放。
- 音声演出：PDFの文字領域と編集可能なトリガーを結びつけ、該当箇所を拡大・下線表示。
- リアルタイム同期：更新要求の直列化と再取得、通信復帰時の再同期により、古いページの応答による上書きを抑制。
- セキュリティ：RLS、非公開Storage、権限を確認するRPC、ユーザー単位の参加コード試行制限（60秒に10回）、Turnstileによる認証保護。
- パフォーマンス：ルート単位の遅延読み込みにより、CIビルドでメインJSバンドルを1060.31 kBから530.59 kBへ削減（約50%）。これはビルド出力サイズの比較であり、実測のページ表示時間ではありません。

## テスト

GitHub ActionsでLint、ビルド、ユニットテスト、本番依存ライブラリの高リスク以上の脆弱性検査を実施しています。

開発者によるローカル総合テスト21項目、本番環境テスト10項目は合格報告済みです。PCとスマートフォン間のゲスト参加、ページ情報更新、いいね・拍手、公開範囲制御を確認しました。データベースの権限制御と試行制限はロールバック付きSQLテスト、CAPTCHAはトークンなしの認証要求が拒否されることを確認しています。

## ローカル開発

Node.js 24、Docker Desktopを利用します。既存のGESTAGE用Supabaseプロジェクトまたは同等のDB・Auth・Storage・Realtime構成が必要です。

```bash
git clone https://github.com/Yuk1Sasak1/gestage.git
cd gestage
```

`frontend/.env.local` に以下を設定してください。

```dotenv
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
VITE_TURNSTILE_SITE_KEY=your-site-key
VITE_PUBLIC_APP_URL=http://localhost:5173
```

Secret KeyやService Role Keyをフロントエンドに設定しないでください。Turnstileの許可ホスト名およびSupabaseの認証リダイレクトURLは実行環境に合わせて設定します。

```bash
docker compose up --build
```

http://localhost:5173 を開きます。

フロントエンドの検査：

```bash
cd frontend
npm ci
npm run lint
npm run build
node --test tests/*.test.ts
npm audit --omit=dev --audit-level=high
```

`supabase/migrations/` は既存DBに対する変更履歴の一部で、空のDBから全構成を復元する初期マイグレーション一式ではありません。`supabase/audit/access-control.sql` で権限設定を確認できます。

## 利用上の注意

- カメラ・マイクの利用にはブラウザの許可が必要です。音声認識の対応状況はブラウザに依存します。
- 無料サービスの利用枠や認証メール送信制限により、利用に制約が生じる場合があります。
- 参加コードを知る人は発表中に参加できます。機密資料の登録は避けてください。

[プライバシーポリシー](https://gestage.pages.dev/privacy)

// Landing copy is intentionally separate from the actual presentation routes.
export type HomeLanguage = "ja" | "en"

export const homeCopy = {
  ja: {
    description: "身振りと声で、思いのままにスライドを操る。もっと自由なプレゼンテーションを。",
    join: "発表に参加",
    start: "発表を始める",
    ending: "身振りと声で、より自然なプレゼンテーションを。",
    features: "Gestageの機能",
    joined: "参加しました",
    account: "アカウントメニュー",
    library: "マイ資料",
    logout: "ログアウト",
    logoutError: "ログアウトに失敗しました。",
    login: "ログイン",
    register: "新規登録",
    privacy: "プライバシーポリシー",
  },
  en: {
    description: "Control your slides with gestures and voice. A freer way to present.",
    join: "Join a session",
    start: "Start presenting",
    ending: "A more natural way to present.",
    features: "Gestage features",
    joined: "Participant joined",
    account: "Account menu",
    library: "My presentations",
    logout: "Sign out",
    logoutError: "Could not sign out.",
    login: "Sign in",
    register: "Create account",
    privacy: "Privacy policy",
  },
} as const

export const homeFeatures = [
  { key: "point", title: { ja: "指差しポインター", en: "Point with your finger" },
    description: { ja: "指を差した場所に赤いポインターが追従。画面に触れず、伝えたい部分を示せます。", en: "Point to any part of your slide. The red pointer follows your fingertip." },
    duration: 4100, page: 3 },
  { key: "swipe", title: { ja: "ジェスチャーで\nページ切替", en: "Turn slides with a gesture" },
    description: { ja: "手を振るだけで次のページへ。発表のリズムを止めずにスライドを操作できます。", en: "A simple hand gesture turns the page, without interrupting your presentation." },
    duration: 3400, page: 4 },
  { key: "voice", title: { ja: "音声による自動強調", en: "Highlight with your voice" },
    description: { ja: "話したキーワードを認識し、スライド上の対応する言葉を自動で強調します。", en: "Gestage recognizes the keywords you say and highlights them on the slide." },
    duration: 4100, page: 6 },
  { key: "join", title: { ja: "QRコードで参加", en: "Join with a QR code" },
    description: { ja: "QRコードを読み取るだけ。聴衆は自分のスマートフォンから発表に参加できます。", en: "Scan the QR code to join the presentation directly from your phone." },
    duration: 3900, page: 10 },
  { key: "react", title: { ja: "リアルタイムの反応", en: "Real-time audience reactions" },
    description: { ja: "いいねや拍手がその場で届きます。聴衆の反応を感じながら発表できます。", en: "Receive likes and applause as they happen. Stay connected to your audience." },
    duration: 4200, page: 12 },
] as const

export type HomeFeature = typeof homeFeatures[number]

export function showHomeAccount(loading: boolean, user: { is_anonymous?: boolean } | null): boolean {
  return !loading && user !== null && !user.is_anonymous
}

export function resolveHomeLanguage(saved: string | null, browserLanguage: string): HomeLanguage {
  if (saved === "ja" || saved === "en") return saved
  return browserLanguage.toLowerCase().startsWith("ja") ? "ja" : "en"
}

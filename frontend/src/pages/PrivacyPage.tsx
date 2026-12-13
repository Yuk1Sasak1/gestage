export function PrivacyPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 text-sm leading-relaxed text-neutral-700">
            <h1 className="mb-2 text-3xl font-bold text-black">プライバシーポリシー</h1>
            <p className="mb-8 text-neutral-500">制定日：2026年12月13日</p>
            <div className="space-y-6">
                <p>GESTAGEは個人開発のプレゼンテーション支援サービスです。本ページはサービスで取り扱う情報と利用目的を説明します。</p>
                <section>
                    <h2 className="mb-2 text-lg font-semibold text-black">1. 取り扱う情報と利用目的</h2>
                    <p>メールアドレス、認証情報、Googleログイン時に提供される基本プロフィール情報、匿名ユーザー識別子を、本人認証とアカウント管理に利用します。Googleのメール本文やDriveのファイルへのアクセスを本アプリから要求することはありません。PDF、ファイル名、演出設定、発表セッション、参加記録、いいね、拍手、ブックマークは、資料管理、発表の共有、参加機能の提供に利用します。IPアドレスや端末・ブラウザ情報、通信ログ等は、サービス提供、不正利用防止、障害調査のために処理される場合があります。認証状態の維持にはブラウザのローカルストレージ等を利用します。</p>
                </section>
                <section>
                    <h2 className="mb-2 text-lg font-semibold text-black">2. カメラ・マイク</h2>
                    <p>ジェスチャー認識は利用者の許可を得てカメラを使用し、MediaPipeでブラウザ内の映像を処理します。本アプリはカメラ映像をサーバーへアップロードする処理を実装していません。音声演出は許可を得てマイクを使用し、ブラウザのWeb Speech APIで音声を認識します。ブラウザによっては音声が提供元の認識サーバーに送信される場合があります。本アプリは音声録音や認識結果を履歴としてサーバーへ保存する処理を実装していません。編集・保存した演出設定は保存対象です。利用者は機能を停止し、ブラウザの権限設定を変更できます。</p>
                </section>
                <section>
                    <h2 className="mb-2 text-lg font-semibold text-black">3. 資料の共有と安全管理</h2>
                    <p>元のPDFは非公開のストレージに保存し、発表時には参加者向けにスライド画像を共有します。終了後の閲覧範囲は発表者の設定に従います。参加コードを知る利用者は発表中に参加できるため、機密資料や第三者の個人情報を含む資料の登録には注意してください。既に閲覧・保存された資料やスクリーンショットの回収は保証できません。アクセス権限、暗号化通信、試行回数制限等により不正利用の抑制に努めます。</p>
                </section>
                <section>
                    <h2 className="mb-2 text-lg font-semibold text-black">4. 外部サービス</h2>
                    <p>認証・データ保存・通信にSupabase、サイト配信とボット対策にCloudflare、GoogleログインにGoogleを利用します。各サービスによる情報処理や国外での処理が発生する場合があります。詳細は各提供元の方針をご確認ください。</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 underline">
                        <li><a href="https://supabase.com/privacy">Supabase Privacy Policy</a></li>
                        <li><a href="https://www.cloudflare.com/privacypolicy/">Cloudflare Privacy Policy</a></li>
                        <li><a href="https://www.cloudflare.com/turnstile-privacy-policy/">Cloudflare Turnstile Privacy Addendum</a></li>
                        <li><a href="https://policies.google.com/privacy?hl=ja">Google プライバシーポリシー</a></li>
                    </ul>
                </section>
                <section>
                    <h2 className="mb-2 text-lg font-semibold text-black">5. 保存・削除とお問い合わせ</h2>
                    <p>保存したPDFは資料一覧から削除できます。共有用画像、参加記録、認証情報、サービス側のログには別の保存期間が適用される場合があり、PDFの削除やログアウトだけで全情報が削除されるわけではありません。アカウントや情報の削除、開示・訂正等については開発者へお問い合わせください。問い合わせ時にパスワード、認証トークン、非公開資料を公開しないでください。</p>
                    <p className="mt-2"><a className="underline" href="https://github.com/Yuk1Sasak1">開発者のGitHubプロフィール</a></p>
                </section>
                <section>
                    <h2 className="mb-2 text-lg font-semibold text-black">6. 方針の変更</h2>
                    <p>サービスの変更等に応じて本方針を更新する場合があります。最新の内容は本ページに掲載します。</p>
                </section>
            </div>
        </main>
    )
}

import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { BrandLogo } from "@/components/layout/BrandLogo"
import { PresentationPreview } from "@/components/home/PresentationPreview"
import { FeatureSection } from "@/components/home/FeatureSection"
import { homeCopy, resolveHomeLanguage, type HomeLanguage } from "@/components/home/homeContent"
import { useHomeMotion } from "@/components/home/useHomeMotion"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/lib/supabase"
import "@/components/home/home.css"

const languageKey = "gestage-home-language"

function initialLanguage() {
  let saved: string | null = null
  try { saved = localStorage.getItem(languageKey) } catch { /* Storage may be disabled. */ }
  return resolveHomeLanguage(saved, navigator.language)
}

function HomeFooter({ language }: { language: HomeLanguage }) {
  const { user, loading } = useAuth()
  const [signingOut, setSigningOut] = useState(false)
  const copy = homeCopy[language]

  async function logout() {
    setSigningOut(true)
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      window.scrollTo({ top: 0 })
    } catch (error) {
      console.error(error)
      window.alert(copy.logoutError)
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <footer className="home-footer">
      <Link to="/" onClick={() => window.scrollTo({ top: 0 })}><BrandLogo /></Link>
      <nav className="home-footer-links" aria-label={language === "ja" ? "アカウントとサイト情報" : "Account and site information"}>
        {!loading && (user && !user.is_anonymous ? <>
          <Link to="/library">{copy.library}</Link>
          <button type="button" onClick={() => void logout()} disabled={signingOut}>{copy.logout}</button>
        </> : <>
          <Link to="/login">{copy.login}</Link>
          <Link to="/register">{copy.register}</Link>
        </>)}
        <Link to="/privacy">{copy.privacy}</Link>
      </nav>
      <span>© {new Date().getFullYear()} GESTAGE</span>
    </footer>
  )
}

export function HomePage() {
  const [language, setLanguage] = useState<HomeLanguage>(initialLanguage)
  const root = useRef<HTMLDivElement>(null)
  const copy = homeCopy[language]
  useHomeMotion(root)

  useEffect(() => {
    const previous = document.documentElement.lang
    document.documentElement.lang = language
    try { localStorage.setItem(languageKey, language) } catch { /* Storage is optional. */ }
    return () => { document.documentElement.lang = previous }
  }, [language])

  return (
    <div ref={root} lang={language} className="gestage-home flex-1" id="home-top">
      <div className="header-shell">
        <header className="header">
          <Link to="/" className="brand" onClick={() => window.scrollTo({ top: 0 })}><BrandLogo /></Link>
          <div className="header-actions">
            <div className="language" aria-label="Language">
              <button type="button" aria-pressed={language === "ja"} onClick={() => setLanguage("ja")}>JA</button>
              <span aria-hidden="true">/</span>
              <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button>
            </div>
            <Link className="btn secondary" to="/join">{copy.join}</Link>
            <Link className="btn primary" to="/present">{copy.start}</Link>
          </div>
        </header>
      </div>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <h1>Present<br />in motion<span>.</span></h1>
            <p>{copy.description}</p>
          </div>
          <div className="hero-view"><PresentationPreview /></div>
        </section>

        <FeatureSection language={language} />

        <section className="ending">
          <h2>The stage is yours<span>.</span></h2>
          <p>{copy.ending}</p>
        </section>
      </main>
      <HomeFooter language={language} />
    </div>
  )
}

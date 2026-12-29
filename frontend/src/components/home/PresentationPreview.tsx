import type { CSSProperties, ReactNode } from "react"
import { Hand, Mic, Maximize } from "lucide-react"
import { homeCopy, type HomeFeature, type HomeLanguage } from "./homeContent"

const slideEyebrow = "THE FUTURE OF PRESENTATIONS"
const number = (n: number) => String(n).padStart(2, "0")

function SlideLabel() {
  return <span className="eyebrow">{slideEyebrow}</span>
}

function SlideRule() {
  return <span className="slide-rule" />
}

// The presentation chrome is shared across the hero and all five examples.
function PresentationFrame({ children, hero = false, page = 1, feature }: {
  children: ReactNode
  hero?: boolean
  page?: number
  feature?: HomeFeature["key"]
}) {
  return (
    <div className={hero ? "window" : "window feature-window"} aria-hidden="true">
      <div className="window-top">
        <span className="dots"><i /><i /><i /></span>
        <span>gestage / presentation</span>
      </div>
      <div className={hero ? "presentation" : "presentation feature-presentation"}>{children}</div>
      <div className="window-bottom">
        <div className="tools">
          <span className="hand-tool anim"><Hand width={16} height={16} strokeWidth={1.5} /></span>
          <span className="mic-tool anim"><Mic width={15} height={15} strokeWidth={1.5} /></span>
          {feature === "voice" && (
            <div className="wave-tools">
              {[5, 10, 7, 14, 7, 10, 5].map((height, i) => (
                <i key={i} className="anim" style={{ "--w": height + "px", "--i": i } as CSSProperties} />
              ))}
            </div>
          )}
        </div>
        <div className="page-nav">
          {"‹\u3000"}<span className={hero ? "hero-page hero-page-first" : "page-index"}>{number(page)} / 12</span>
          {hero && <span className="hero-page-second">02 / 12</span>}
          {feature === "swipe" && <span className="page-index-new anim">05 / 12</span>}
         {"\u3000›"}
        </div>
        <Maximize width={15} height={15} strokeWidth={1.5} />
      </div>
      {!hero && <span className="demo-clock anim" />}
    </div>
  )
}

export function PresentationPreview() {
  return (
    <PresentationFrame hero>
      <div className="hero-slide hero-slide-a">
        <SlideLabel /><h2>Ideas in motion.</h2><SlideRule /><span className="hero-red-point" />
      </div>
      <div className="hero-slide hero-slide-b">
        <SlideLabel /><h2>Make every <em>word</em> count.</h2><SlideRule />
      </div>
    </PresentationFrame>
  )
}

function SampleQr() {
  // A decorative, deliberately nonfunctional QR pattern (not a live session).
  const cells: boolean[] = []
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      const finder = [[0, 0], [14, 0], [0, 14]].find(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7)
      if (finder) {
        const [a, b] = finder
        cells.push(x === a || x === a + 6 || y === b || y === b + 6 ||
          (x >= a + 2 && x <= a + 4 && y >= b + 2 && y <= b + 4))
      } else {
        cells.push((x * 67 + y * 37 + x * y * 11 + x * x * 3 + y * y) % 11 < 5)
      }
    }
  }
  return <div className="sample-qr">{cells.map((ink, i) => <i key={i} className={ink ? "ink" : undefined} />)}</div>
}

function Heart() {
  return <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21 3.5 12.8C-1.6 7.7 5.6 1 12 7.1 18.4 1 25.6 7.7 20.5 12.8Z" /></svg>
}

function Clap() {
  return (
    <svg viewBox="0 0 24 24" fill="none">
      <path d="m6 13 4-6c.9-1.4 2.4 0 1.7 1.2l-1.6 3 5-6c1-1.1 2.5.1 1.5 1.3l-3.2 4.1 4.3-3.7c1-.9 2.4.5 1.4 1.5l-4.2 4 4.4-2.7c1.2-.8 2.3.8 1.1 1.6l-6.1 4.5 2.6 0c2 0 2.1 2.1.2 2.4l-6.8 1c-4.8.8-7.2-3.5-4.3-6.6ZM4 7 2 5m5-1L6 1m6 2 1-2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function FeatureSlide({ feature, language }: { feature: HomeFeature["key"]; language: HomeLanguage }) {
  switch (feature) {
    case "point":
      return <>
        <div className="demo-slide point-slide">
          <SlideLabel /><h3>The next frontier.</h3>
          <div className="demo-chart">
            <div className="chart-caption">Inference speed <span className="chart-sample">Sample data</span></div>
            <div className="chart-bars">
              {[32, 50, 69, 92].map((height, i) => (
                <div key={height}><i className={i === 3 ? "chart-target" : undefined} style={{ "--h": height + "%" } as CSSProperties} /><span>{"ABCD"[i]}</span></div>
              ))}
            </div>
          </div>
        </div>
        <span className="laser-point anim" /><span className="laser-ring anim" />
      </>
    case "swipe":
      return <>
        <div className="page-viewport">
          <div className="demo-slide page-first anim"><SlideLabel /><h3>From idea to action.</h3><SlideRule /><p>Rethinking how we present.</p></div>
          <div className="demo-slide page-second anim"><SlideLabel /><h3>Present hands-free.</h3><SlideRule /><p>Control without a click.</p></div>
        </div>
        <div className="gesture-line anim"><i /><i /><i /><span /></div>
      </>
    case "voice":
      return <>
        <div className="demo-slide voice-slide"><SlideLabel /><h3>Make every <em className="spoken anim">word</em><br />count.</h3><SlideRule /></div>
        <div className="speech-chip anim">word</div>
      </>
    case "join":
      return <>
        <div className="demo-slide join-slide">
          <SlideLabel />
          <div className="qr-content">
            <div><h3>Join the<br />session.</h3><SlideRule /></div>
            <div className="qr-group"><SampleQr /><span className="qr-beam anim" /><span className="qr-outline anim" /><small>Sample QR</small></div>
          </div>
        </div>
        <div className="join-toast anim"><span className="join-ok">✓</span><span>{homeCopy[language].joined}</span></div>
      </>
    case "react":
      return <>
        <div className="demo-slide react-slide"><SlideLabel /><h3>Thank you.</h3><SlideRule /></div>
        <div className="reaction-cloud"><span className="float-heart anim"><Heart /></span><span className="float-clap anim"><Clap /></span><span className="float-heart second anim"><Heart /></span></div>
        <div className="reaction-summary anim"><span><Heart /> <b>2</b></span><span><Clap /> <b>1</b></span></div>
      </>
  }
}

export function FeaturePreview({ feature, language }: { feature: HomeFeature; language: HomeLanguage }) {
  return (
    <PresentationFrame page={feature.page} feature={feature.key}>
      <FeatureSlide feature={feature.key} language={language} />
    </PresentationFrame>
  )
}

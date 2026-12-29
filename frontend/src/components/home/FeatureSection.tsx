import type { CSSProperties } from "react"
import { FeaturePreview } from "./PresentationPreview"
import { homeCopy, homeFeatures, type HomeLanguage } from "./homeContent"

export function FeatureSection({ language }: { language: HomeLanguage }) {
  return (
    <div className="unified-features" aria-label={homeCopy[language].features}>
      {homeFeatures.map((feature, index) => (
        <section
          key={feature.key}
          className="feature-section"
          data-feature={feature.key}
          style={{ "--demo-time": feature.duration + "ms" } as CSSProperties}
          aria-labelledby={`feature-${feature.key}-title`}
        >
          <div className="feature-inner">
            <div className="feature-copy">
              <span className="feature-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h2 id={`feature-${feature.key}-title`}>{feature.title[language]}</h2>
              <p>{feature.description[language]}</p>
            </div>
            <div className="feature-media">
              <FeaturePreview feature={feature} language={language} />
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}

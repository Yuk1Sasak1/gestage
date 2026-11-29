
import { Hand, Mic, Users } from "lucide-react"

const features = [
  {
    icon: Hand,
    label: "Gesture",
    title: "手で操作する",
    description:
      "指差しやスワイプで、スライドを直感的に操作。",
  },
  {
    icon: Mic,
    label: "Voice",
    title: "声で強調する",
    description:
      "話した言葉に合わせて、重要な文字を強調。",
  },
  {
    icon: Users,
    label: "Interactive",
    title: "聴講者とつながる",
    description:
      "QRコードから参加し、リアルタイムでリアクション。",
  },
]

export function FeatureSection() {
  return (
    <section className="mt-28 w-full max-w-4xl">

      <div className="text-center">
        <p className="text-xs font-medium tracking-widest text-neutral-500">
          FEATURES
        </p>

        <h2 className="mt-4 text-2xl md:text-4xl font-bold tracking-tight">
          プレゼンを、もっと直感的に。
        </h2>

        <p className="mt-4 text-neutral-500">
          伝えることに集中できる、新しいプレゼン体験。
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">

        {features.map((feature) => (
          <div
            key={feature.label}
            className="rounded-xl border border-neutral-200 p-6 transition-colors hover:bg-neutral-50"
          >
            <div className="flex size-12 items-center justify-center rounded-lg bg-neutral-100">
              <feature.icon className="size-6" />
            </div>

            <p className="mt-6 text-xs text-neutral-500">
              {feature.label}
            </p>

            <h3 className="mt-2 text-lg font-semibold">
              {feature.title}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-neutral-500">
              {feature.description}
            </p>
          </div>
        ))}

      </div>
    </section>
  )
}

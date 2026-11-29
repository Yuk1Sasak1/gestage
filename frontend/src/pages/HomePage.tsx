
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { PresentationPreview } from "@/components/home/PresentationPreview"
import { FeatureSection } from "@/components/home/FeatureSection"
import { useNavigate } from "react-router-dom"

export function HomePage() {
    const navigate = useNavigate()
    const [status, setStatus] = useState("接続確認中")

    useEffect(() => {
        fetch("/api/v1/health")
            .then((response) => {
                if (!response.ok) throw new Error("API error")
                return response.json()
            })
            .then((data) => setStatus(data.status))
            .catch(() => setStatus("接続失敗"))
    }, [])

    return (
        <main className="flex-1 flex flex-col items-center justify-center bg-white text-black px-6 py-24">
            <p className="mb-6 text-xs font-medium tracking-widest text-neutral-500">
                A NEW WAY TO PRESENT
            </p>

            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-center">
                伝えるを、もっと自由に。
            </h1>

            <p className="mt-6 text-base md:text-lg text-neutral-500 text-center">
                ジェスチャーと音声で、プレゼンの可能性を広げる。
            </p>


            <div className="mt-10 flex flex-col sm:flex-row gap-3">
                <Button size="lg" onClick={() => navigate("/present")}>
                    発表を始める
                    <ArrowRight className="size-4" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate("/join")}>
                    発表に参加
                </Button>
            </div>

            <p className="mt-6 text-sm text-gray-500">
                API接続状態：{status}
            </p>
            <div className="mt-16 flex w-full justify-center">
                <PresentationPreview />
            </div>

            <FeatureSection />

        </main>
    )
}

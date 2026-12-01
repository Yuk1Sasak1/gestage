
import { Play } from "lucide-react"
import { Button } from "@/components/ui/button"

import type {
    EffectRule,
    EffectKind,
    TextRegion,
} from "@/lib/voiceEffects"

type PanelProps = {
    rules: EffectRule[]
    regions: TextRegion[]
    onUpdate: (
        id: string,
        changes: Partial<EffectRule>
    ) => void
    onPreview: (rule: EffectRule) => void
}

export function VoiceEffectsPanel({
    rules,
    regions,
    onUpdate,
    onPreview,
}: PanelProps) {
    return (
        <section className="mt-6 rounded-xl border bg-white p-5 text-black">
            <h2 className="text-lg font-semibold">
                強調演出
            </h2>

            {rules.length === 0 && (
                <p className="mt-4 text-sm text-neutral-500">
                    強調候補が見つかりませんでした。
                </p>
            )}

            <div className="mt-4 grid gap-3 md:grid-cols-2">
                {rules.map((rule) => (
                    <div
                        key={rule.id}
                        className="space-y-3 rounded-lg border p-4"
                    >
                        <div>
                            <label className="text-xs text-neutral-500">
                                強調対象
                            </label>

                            <select
                                value={rule.region.id}
                                className="mt-1 w-full rounded-md border bg-white p-2 text-sm"
                                onChange={(e) => {
                                    const region = regions.find(
                                        (item) => item.id === e.target.value
                                    )

                                    if (region) {
                                        onUpdate(rule.id, { region })
                                    }
                                }}
                            >
                                {regions.map((region) => (
                                    <option
                                        key={region.id}
                                        value={region.id}
                                    >
                                        {region.text}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="text-xs text-neutral-500">
                                反応する音声
                            </label>

                            <input
                                value={rule.trigger}
                                onChange={(e) =>
                                    onUpdate(rule.id, {
                                        trigger: e.target.value,
                                    })
                                }
                                className="mt-1 w-full rounded-md border p-2 text-sm"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <select
                                aria-label="演出の種類"
                                value={rule.kind}
                                onChange={(e) =>
                                    onUpdate(rule.id, {
                                        kind: e.target.value as EffectKind,
                                    })
                                }
                                className="rounded-md border bg-white p-2 text-sm"
                            >
                                <option value="zoom">拡大</option>
                                <option value="underline">下線</option>
                            </select>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onPreview(rule)}
                            >
                                <Play className="size-4" />
                                プレビュー
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}

export function VoiceEffectOverlay({
    rule,
}: {
    rule: EffectRule | null
}) {
    if (!rule) return null

    const region = rule.region

    const position = {
        left: `${region.x * 100}%`,
        top: `${region.y * 100}%`,
        width: `${region.width * 100}%`,
        height: `${region.height * 100}%`,
    }

    if (rule.kind === "underline") {
        return (
            <div
                className="pointer-events-none absolute z-10"
                style={{
                    ...position,
                    borderBottom: "3px solid #ef4444",
                }}
            />
        )
    }

    return (
        <div
            className="pointer-events-none absolute z-10 flex items-center justify-center"
            style={position}
        >
            <div
                className="whitespace-nowrap rounded-md border bg-white px-2 font-bold text-red-600 shadow-lg"
                style={{
                    fontSize: `clamp(16px, ${region.height * 180}cqh, 120px)`,
                    transform: "scale(1.15)",
                }}
            >
                {region.text}
            </div>
        </div>
    )
}

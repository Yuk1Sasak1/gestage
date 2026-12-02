import type { SavedEffects } from "@/lib/presentations"
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react"

import type { PDFDocumentProxy } from "pdfjs-dist"

import {
    extractTextRegions,
    createDefaultRules,
    matchesTrigger,
} from "@/lib/voiceEffects"

import type {
    EffectRule,
    TextRegion,
} from "@/lib/voiceEffects"

type RecognitionEvent = {
    resultIndex: number
    results: ArrayLike<{
        isFinal: boolean
        0: { transcript: string }
    }>
}

type Recognition = {
    lang: string
    continuous: boolean
    interimResults: boolean
    onresult: ((event: RecognitionEvent) => void) | null
    onerror: ((event: { error: string }) => void) | null
    onend: (() => void) | null
    onstart: (() => void) | null
    start: () => void
    stop: () => void
    abort: () => void
}

type RecognitionConstructor = new () => Recognition

type SpeechWindow = Window & {
    SpeechRecognition?: RecognitionConstructor
    webkitSpeechRecognition?: RecognitionConstructor
}

type PageEffects = {
    regions: TextRegion[]
    rules: EffectRule[]
}

const EFFECT_DURATION = 2200
const REACTION_COOLDOWN = 2500

export function useVoiceEffects(
    pdf: PDFDocumentProxy | null,
    pageNumber: number,
    initialEffects: SavedEffects = {}
) {
    const [enabled, setEnabled] = useState(false)
    const [status, setStatus] = useState("停止中")
    const [transcript, setTranscript] = useState("")

    const [pages, setPages] = useState<
        Record<number, PageEffects>
    >({})

    const [active, setActive] = useState<{
        page: number
        rule: EffectRule
    } | null>(null)

    const timerRef = useRef<number | undefined>(undefined)
    const lastTriggerRef = useRef<Record<string, number>>({})
    const [savedEffects] = useState(initialEffects)
    const currentPage = pages[pageNumber]

    const rulesRef = useRef<EffectRule[]>([])
    const pageRef = useRef(pageNumber)

    // PDF内の文字抽出
    useEffect(() => {
        if (!pdf || currentPage) return

        let cancelled = false

        const load = async () => {
            try {
                const page = await pdf.getPage(pageNumber)
                const regions = await extractTextRegions(page)

                if (cancelled) return

                setPages((previous) => {
                    if (previous[pageNumber]) return previous

                    return {
                        ...previous,
                        [pageNumber]: {
                            regions,
                            rules: savedEffects[pageNumber] ?? createDefaultRules(regions),
                        },
                    }
                })
            } catch (error) {
                console.error("文字抽出に失敗しました", error)
            }
        }

        void load()

        return () => {
            cancelled = true
        }
    }, [pdf, pageNumber, currentPage, savedEffects])

    // 現在のページと演出設定を同期
    useEffect(() => {
        rulesRef.current = currentPage?.rules ?? []
        pageRef.current = pageNumber
    }, [currentPage, pageNumber])

    // 強調演出を表示
    const activate = useCallback((
        rule: EffectRule,
        page: number
    ) => {
        window.clearTimeout(timerRef.current)

        setActive({ rule, page })

        timerRef.current = window.setTimeout(() => {
            setActive(null)
        }, EFFECT_DURATION)
    }, [])

    const preview = useCallback((rule: EffectRule) => {
        activate(rule, pageNumber)
    }, [activate, pageNumber])

    // 演出設定の編集
    const updateRule = useCallback((
        id: string,
        changes: Partial<EffectRule>
    ) => {
        setPages((previous) => {
            const page = previous[pageNumber]
            if (!page) return previous

            return {
                ...previous,
                [pageNumber]: {
                    ...page,
                    rules: page.rules.map((rule) =>
                        rule.id === id
                            ? { ...rule, ...changes }
                            : rule
                    ),
                },
            }
        })
    }, [pageNumber])

    // 音声認識
    useEffect(() => {
        if (!enabled) return

        const speechWindow = window as SpeechWindow

        const SpeechRecognition =
            speechWindow.SpeechRecognition ??
            speechWindow.webkitSpeechRecognition

        let recognition: Recognition | undefined
        let disposed = false
        let restartAllowed = true
        let restartTimer: number | undefined

        const start = () => {
            if (disposed) return

            try {
                recognition?.start()
            } catch (error) {
                console.error(error)
                setStatus("音声認識の起動に失敗")
                setEnabled(false)
            }
        }

        const initialize = () => {
            if (!SpeechRecognition) {
                setStatus("非対応ブラウザ")
                setEnabled(false)
                return
            }

            recognition = new SpeechRecognition()

            recognition.lang = "ja-JP"
            recognition.continuous = true
            recognition.interimResults = true

            recognition.onstart = () => {
                if (!disposed) {
                    setStatus("認識中")
                }
            }

            recognition.onresult = (event) => {
                if (disposed) return

                const texts: string[] = []

                for (
                    let i = event.resultIndex;
                    i < event.results.length;
                    i++
                ) {
                    texts.push(event.results[i][0].transcript)
                }

                const text = texts.join(" ")

                setTranscript(text)

                const now = Date.now()

                const matched = [...rulesRef.current]
                    .sort((a, b) => b.trigger.length - a.trigger.length)
                    .find((rule) => {
                        const key = `${pageRef.current}-${rule.id}`
                        const last = lastTriggerRef.current[key] ?? 0

                        return (
                            matchesTrigger(text, rule.trigger) &&
                            now - last >= REACTION_COOLDOWN
                        )
                    })

                if (matched) {
                    const key = `${pageRef.current}-${matched.id}`

                    lastTriggerRef.current[key] = now
                    activate(matched, pageRef.current)
                }
            }

            recognition.onerror = (event) => {
                if (disposed) return

                if (event.error === "no-speech") return

                restartAllowed = false
                setStatus(`認識エラー: ${event.error}`)
                setEnabled(false)
            }

            recognition.onend = () => {
                if (disposed || !restartAllowed) return

                restartTimer = window.setTimeout(start, 300)
            }

            start()
        }

        const initialTimer =
            window.setTimeout(initialize, 0)

        return () => {
            disposed = true
            restartAllowed = false

            window.clearTimeout(initialTimer)
            window.clearTimeout(restartTimer)

            if (recognition) {
                recognition.onresult = null
                recognition.onerror = null
                recognition.onend = null
                recognition.onstart = null
                recognition.abort()
            }
        }
    }, [enabled, activate])

    useEffect(() => {
        return () => {
            window.clearTimeout(timerRef.current)
        }
    }, [])

    const toggle = () => {
        if (enabled) {
            setEnabled(false)
            setStatus("停止中")
            setActive(null)
            window.clearTimeout(timerRef.current)
        } else {
            setStatus("起動中...")
            setTranscript("")
            lastTriggerRef.current = {}
            setEnabled(true)
        }
    }

    const allEffects: SavedEffects = {
        ...savedEffects,
    }

    for (const [page, value] of Object.entries(pages)) {
        allEffects[Number(page)] = value.rules
    }

    return {
        allEffects,
        enabled,
        status,
        transcript,
        toggle,
        rules: currentPage?.rules ?? [],
        regions: currentPage?.regions ?? [],
        activeRule:
            active?.page === pageNumber
                ? active.rule
                : null,
        preview,
        updateRule,
    }
}

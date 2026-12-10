
import { supabase } from "@/lib/supabase"
import { getCaptchaToken } from "@/lib/turnstile"
import { requireJoinedSession } from "@/lib/joinResult"
import type { PDFDocumentProxy } from "pdfjs-dist"

export type Visibility = "all" | "selected" | "private"

export type PresentationSession = {
    id: string
    presentation_id: string
    host_id: string
    join_code: string
    title: string
    status: "waiting" | "live" | "ended"
    current_page: number
    total_pages: number
    visibility: Visibility
    public_pages: number[]
    created_at: string
    ended_at: string | null
}

export type SessionStats = {
    participants: number
    likes: number
    claps: number
    liked: boolean
    bookmarked: boolean
}

export async function ensureGuest() {
    const { data, error } = await supabase.auth.getSession()

    if (error) throw error
    if (data.session) return data.session.user

    const result = await supabase.auth.signInAnonymously({
        options: { captchaToken: await getCaptchaToken() },
    })

    if (result.error) throw result.error
    if (!result.data.user) {
        throw new Error("ゲスト認証に失敗しました")
    }

    return result.data.user
}

export async function createSession(
    presentationId: string,
    totalPages: number
) {
    const { data, error } = await supabase.rpc("create_session", {
        p_presentation_id: presentationId,
        p_total_pages: totalPages,
    })

    if (error) throw error

    return data as PresentationSession
}

export async function joinSession(code: string) {
    await ensureGuest()

    const { data, error } = await supabase.rpc("join_session", {
        p_join_code: code,
    })

    if (error) throw error

    return requireJoinedSession(data as PresentationSession | null)
}

export async function startSession(id: string) {
    const { error } = await supabase.rpc("start_session", {
        p_session_id: id,
    })

    if (error) throw error
}

export async function getSession(id: string) {
    const { data, error } = await supabase
        .from("presentation_sessions")
        .select("*")
        .eq("id", id)
        .single()

    if (error) throw error

    return data as PresentationSession
}

export async function updateSessionPage(
    id: string,
    page: number
) {
    const { error } = await supabase.rpc("update_session_page", {
        p_session_id: id,
        p_page: page,
    })

    if (error) throw error
}

export async function sendHeartbeat(id: string) {
    const { error } = await supabase.rpc("session_heartbeat", {
        p_session_id: id,
    })

    if (error) throw error
}

export async function getSessionStats(
    id: string,
    page: number
) {
    const { data, error } = await supabase.rpc("get_session_stats", {
        p_session_id: id,
        p_page: page,
    })

    if (error) throw error

    return data as SessionStats
}

export async function toggleLike(
    id: string,
    page: number
) {
    const { data, error } = await supabase.rpc("toggle_session_like", {
        p_session_id: id,
        p_page: page,
    })

    if (error) throw error

    return data as boolean
}

export async function addClap(
    id: string,
    page: number
) {
    const { data, error } = await supabase.rpc("add_session_clap", {
        p_session_id: id,
        p_page: page,
    })

    if (error) throw error

    return data as boolean
}

export async function toggleBookmark(
    id: string,
    page: number
) {
    const { data, error } = await supabase.rpc("toggle_session_bookmark", {
        p_session_id: id,
        p_page: page,
    })

    if (error) throw error

    return data as boolean
}

export async function getBookmarks(id: string) {
    const { data, error } = await supabase
        .from("session_bookmarks")
        .select("page_number")
        .eq("session_id", id)
        .order("page_number")

    if (error) throw error

    return data.map((item) => item.page_number as number)
}

export async function endSession(
    id: string,
    visibility: Visibility,
    publicPages: number[] = []
) {
    const { error } = await supabase.rpc("end_session", {
        p_session_id: id,
        p_visibility: visibility,
        p_public_pages: publicPages,
    })

    if (error) throw error
}

export async function uploadSessionSlides(
    pdf: PDFDocumentProxy,
    sessionId: string,
    onProgress?: (current: number, total: number) => void
) {
    for (let number = 1; number <= pdf.numPages; number++) {
        const page = await pdf.getPage(number)

        const original = page.getViewport({ scale: 1 })

        const scale =
            1600 / Math.max(original.width, original.height)

        const viewport = page.getViewport({ scale })

        const canvas = document.createElement("canvas")

        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)

        const context = canvas.getContext("2d")

        if (!context) {
            throw new Error("Canvasの作成に失敗しました")
        }

        try {
            await page.render({
                canvas,
                canvasContext: context,
                viewport,
            }).promise

            const blob = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob(
                    (value) => {
                        if (value && value.type === "image/webp") {
                            resolve(value)
                        } else {
                            reject(new Error("画像変換に失敗しました"))
                        }
                    },
                    "image/webp",
                    0.9
                )
            })

            const { error } = await supabase.storage
                .from("session-slides")
                .upload(`${sessionId}/${number}.webp`, blob, {
                    contentType: "image/webp",
                    upsert: true,
                })

            if (error) throw error

            onProgress?.(number, pdf.numPages)
        } finally {
            canvas.width = 0
            canvas.height = 0
        }
    }
}

export async function downloadSlide(
    sessionId: string,
    page: number
) {
    const { data, error } = await supabase.storage
        .from("session-slides")
        .download(`${sessionId}/${page}.webp`)

    if (error) throw error

    return data
}

import { useCallback, useEffect, useRef, useState } from "react"
import { supabase } from "@/lib/supabase"
import { getSession, getSessionStats, sendHeartbeat } from "@/lib/sessions"
import type { PresentationSession, SessionStats } from "@/lib/sessions"
import { createSessionRefresh } from "@/lib/sessionRefresh"

const emptyStats: SessionStats = {
    participants: 0,
    likes: 0,
    claps: 0,
    liked: false,
    bookmarked: false,
}

type Snapshot = { session: PresentationSession; stats: SessionStats }
type Controller = ReturnType<typeof createSessionRefresh<Snapshot>>

export function useSession(sessionId: string | null, page: number, isHost: boolean) {
    const [snapshot, setSnapshot] = useState<(Snapshot & { page: number }) | null>(null)
    const [failure, setFailure] = useState<{ id: string; message: string } | null>(null)
    const controller = useRef<Controller | null>(null)
    const pageRef = useRef(page)

    const refresh = useCallback(() => controller.current?.refresh() ?? Promise.resolve(), [])

    // Keep the page up to date without rebuilding the Realtime subscription.
    useEffect(() => {
        pageRef.current = page
        controller.current?.setPage(page)
    }, [page])

    useEffect(() => {
        if (!sessionId) return

        let ended = false
        let disposed = false
        const queue = createSessionRefresh<Snapshot>(
            async (requestedPage) => {
                const [session, stats] = await Promise.all([
                    getSession(sessionId),
                    getSessionStats(sessionId, requestedPage),
                ])
                return { session, stats }
            },
            (value, requestedPage) => {
                ended = value.session.status === "ended"
                setSnapshot({ ...value, page: requestedPage })
                setFailure(null)
            },
            (error) => {
                console.error(error)
                setFailure({ id: sessionId, message: "発表情報を取得できませんでした" })
            },
            pageRef.current,
        )
        controller.current = queue
        const request = () => {
            if (!disposed) void queue.refresh()
        }
        const channel = supabase
            .channel(`session:${sessionId}:${Math.random().toString(36).slice(2)}`)
            .on("postgres_changes", { event: "*", schema: "public", table: "presentation_sessions", filter: `id=eq.${sessionId}` }, request)
            .on("postgres_changes", { event: "*", schema: "public", table: "session_participants", filter: `session_id=eq.${sessionId}` }, request)
            .on("postgres_changes", { event: "*", schema: "public", table: "session_likes", filter: `session_id=eq.${sessionId}` }, request)
            .on("postgres_changes", { event: "*", schema: "public", table: "session_claps", filter: `session_id=eq.${sessionId}` }, request)
            .subscribe(status => {
                if (status === "SUBSCRIBED") request()
            })

        request()
        // Polling remains a fallback for missed events and RLS-filtered reactions.
        const interval = window.setInterval(() => {
            if (!ended) request()
        }, 5000)
        window.addEventListener("online", request)

        return () => {
            disposed = true
            queue.dispose()
            if (controller.current === queue) controller.current = null
            window.clearInterval(interval)
            window.removeEventListener("online", request)
            void supabase.removeChannel(channel)
        }
    }, [sessionId])

    const current = snapshot?.session.id === sessionId ? snapshot : null
    const session = current?.session ?? null
    const ended = session?.status === "ended"

    useEffect(() => {
        if (!sessionId || isHost || ended) return
        const heartbeat = () => {
            void sendHeartbeat(sessionId).catch(console.error)
        }
        heartbeat()
        const interval = window.setInterval(heartbeat, 15000)
        window.addEventListener("online", heartbeat)
        return () => {
            window.clearInterval(interval)
            window.removeEventListener("online", heartbeat)
        }
    }, [sessionId, isHost, ended])

    return {
        session,
        stats: current?.page === page ? current.stats : { ...emptyStats, participants: current?.stats.participants ?? 0 },
        error: failure?.id === sessionId ? failure.message : "",
        refresh,
    }
}

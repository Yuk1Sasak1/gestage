
import { useCallback, useEffect, useState } from "react"

import { supabase } from "@/lib/supabase"

import {
    getSession,
    getSessionStats,
    sendHeartbeat,
} from "@/lib/sessions"

import type {
    PresentationSession,
    SessionStats,
} from "@/lib/sessions"

const emptyStats: SessionStats = {
    participants: 0,
    likes: 0,
    claps: 0,
    liked: false,
    bookmarked: false,
}

export function useSession(
    sessionId: string | null,
    page: number,
    isHost: boolean
) {
    const [session, setSession] =
        useState<PresentationSession | null>(null)

    const [stats, setStats] =
        useState<SessionStats>(emptyStats)

    const [error, setError] = useState("")

    const refresh = useCallback(async () => {
        if (!sessionId) return

        try {
            const [sessionData, statsData] =
                await Promise.all([
                    getSession(sessionId),
                    getSessionStats(sessionId, page),
                ])

            setSession(sessionData)
            setStats(statsData)
            setError("")
        } catch (error) {
            console.error(error)
            setError("発表情報を取得できませんでした")
        }
    }, [sessionId, page])

    useEffect(() => {
        if (!sessionId) return

        const channel = supabase
            .channel(
                `session:${sessionId}:${Math.random().toString(36).slice(2)}`
            )
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "presentation_sessions",
                    filter: `id=eq.${sessionId}`,
                },
                () => void refresh()
            )
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "session_participants",
                    filter: `session_id=eq.${sessionId}`,
                },
                () => void refresh()
            )
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "session_likes",
                    filter: `session_id=eq.${sessionId}`,
                },
                () => void refresh()
            )
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "session_claps",
                    filter: `session_id=eq.${sessionId}`,
                },
                () => void refresh()
            )
            .subscribe()

        const initial = window.setTimeout(
            () => void refresh(),
            0
        )

        const interval = window.setInterval(
            () => void refresh(),
            5000
        )

        return () => {
            window.clearTimeout(initial)
            window.clearInterval(interval)
            void supabase.removeChannel(channel)
        }
    }, [sessionId, refresh])

    useEffect(() => {
        if (!sessionId || isHost) return

        const heartbeat = () => {
            void sendHeartbeat(sessionId).catch(console.error)
        }

        heartbeat()

        const interval = window.setInterval(
            heartbeat,
            15000
        )

        return () => window.clearInterval(interval)
    }, [sessionId, isHost])

    return {
        session,
        stats,
        error,
        refresh,
    }
}

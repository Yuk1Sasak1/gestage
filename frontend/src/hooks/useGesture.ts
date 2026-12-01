
import { useEffect, useRef, useState } from "react"
import type { HandLandmarker } from "@mediapipe/tasks-vision"

import {
    detectGesture,
    mapPointer,
    smoothPointer,
} from "@/lib/gesture"

import type { Point } from "@/lib/gesture"

type Options = {
    enabled: boolean
    onNext: () => void
    onPrevious: () => void
}

const SWIPE_THRESHOLD = 0.18
const SWIPE_WINDOW = 450
const SWIPE_COOLDOWN = 850

export function useGesture({
    enabled,
    onNext,
    onPrevious,
}: Options) {
    const videoRef = useRef<HTMLVideoElement>(null)

    const [pointer, setPointer] = useState<Point | null>(null)
    const [status, setStatus] = useState("停止中")

    useEffect(() => {
        if (!enabled) return

        let disposed = false
        let stream: MediaStream | null = null
        let landmarker: HandLandmarker | null = null
        let frameId = 0

        let previousVideoTime = -1
        let previousPoint: Point | null = null

        let swipeStart: {
            x: number
            y: number
            time: number
        } | null = null

        let lastSwipe = -Infinity
        let swipeLocked = false

        let pointFrames = 0
        let palmFrames = 0
        let lastInference = 0

        const video = videoRef.current

        const release = () => {
            cancelAnimationFrame(frameId)

            stream?.getTracks().forEach((track) => {
                track.stop()
            })

            landmarker?.close()

            if (video) {
                video.srcObject = null
            }

            stream = null
            landmarker = null
        }

        const detect = (now: number) => {
            if (disposed || !video || !landmarker) return

            frameId = requestAnimationFrame(detect)

            if (
                video.readyState < 2 ||
                video.currentTime === previousVideoTime ||
                now - lastInference < 33
            ) {
                return
            }

            previousVideoTime = video.currentTime
            lastInference = now

            try {
                const result = landmarker.detectForVideo(video, now)
                const hand = result.landmarks[0]

                if (!hand) {
                    setPointer(null)
                    previousPoint = null
                    swipeStart = null
                    swipeLocked = false
                    pointFrames = 0
                    palmFrames = 0
                    return
                }

                const gesture = detectGesture(hand)

                pointFrames =
                    gesture === "point" ? pointFrames + 1 : 0

                palmFrames =
                    gesture === "palm" ? palmFrames + 1 : 0

                if (gesture === "point" && pointFrames >= 3) {
                    const current = mapPointer(hand[8])

                    previousPoint = smoothPointer(
                        previousPoint,
                        current
                    )

                    setPointer(previousPoint)
                } else {
                    previousPoint = null
                    setPointer(null)
                }

                if (gesture !== "palm") {
                    swipeStart = null
                    swipeLocked = false
                    return
                }

                if (
                    palmFrames < 3 ||
                    swipeLocked ||
                    now - lastSwipe < SWIPE_COOLDOWN
                ) {
                    return
                }

                const palm = {
                    x: 1 - hand[9].x,
                    y: hand[9].y,
                }

                if (
                    !swipeStart ||
                    now - swipeStart.time > SWIPE_WINDOW
                ) {
                    swipeStart = {
                        ...palm,
                        time: now,
                    }
                    return
                }

                const dx = palm.x - swipeStart.x
                const dy = palm.y - swipeStart.y

                if (
                    Math.abs(dx) >= SWIPE_THRESHOLD &&
                    Math.abs(dx) > Math.abs(dy) * 1.8
                ) {
                    if (dx < 0) {
                        onNext()
                    } else {
                        onPrevious()
                    }

                    lastSwipe = now
                    swipeStart = null
                    swipeLocked = true
                }
            } catch (error) {
                console.error(error)
                setPointer(null)
                setStatus("認識エラー")
                release()
            }
        }

        const start = async () => {
            setStatus("起動中...")

            try {
                if (!video) {
                    throw new Error("Video element not found")
                }

                const camera =
                    await navigator.mediaDevices.getUserMedia({
                        video: {
                            width: { ideal: 640 },
                            height: { ideal: 480 },
                            frameRate: { ideal: 30 },
                        },
                        audio: false,
                    })

                if (disposed) {
                    camera.getTracks().forEach((track) => {
                        track.stop()
                    })
                    return
                }

                stream = camera
                video.srcObject = stream

                await video.play()

                if (disposed) return

                const {
                    FilesetResolver,
                    HandLandmarker,
                } = await import("@mediapipe/tasks-vision")

                if (disposed) return

                const vision =
                    await FilesetResolver.forVisionTasks("/wasm")

                if (disposed) return

                const model =
                    await HandLandmarker.createFromOptions(vision, {
                        baseOptions: {
                            modelAssetPath:
                                "/models/hand_landmarker.task",
                            delegate: "CPU",
                        },
                        runningMode: "VIDEO",
                        numHands: 1,
                        minHandDetectionConfidence: 0.6,
                        minHandPresenceConfidence: 0.6,
                        minTrackingConfidence: 0.6,
                    })

                if (disposed) {
                    model.close()
                    return
                }

                landmarker = model

                setStatus("認識中")
                frameId = requestAnimationFrame(detect)
            } catch (error) {
                console.error(error)

                if (!disposed) {
                    setPointer(null)
                    setStatus("カメラ・モデル起動エラー")
                    release()
                }
            }
        }

        void start()

        return () => {
            disposed = true
            release()
        }
    }, [enabled, onNext, onPrevious])

    return {
        videoRef,
        pointer: enabled ? pointer : null,
        status: enabled ? status : "停止中",
    }
}

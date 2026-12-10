import { useEffect, useRef, useState } from "react"
import type { HandLandmarker } from "@mediapipe/tasks-vision"
import { detectGesture, mapPointer, smoothPointer } from "@/lib/gesture"
import type { Point } from "@/lib/gesture"

type Options = {
    enabled: boolean
    onNext: () => void
    onPrevious: () => void
}
type Sample = Point & { time: number }

const SWIPE_THRESHOLD = 0.11
const SWIPE_WINDOW = 700
const SWIPE_COOLDOWN = 500
const PALM_GRACE = 150
const REST_TIME = 250
const REST_RADIUS = 0.025
const HORIZONTAL_RATIO = 1.4

export function useGesture({ enabled, onNext, onPrevious }: Options) {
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
        let samples: Sample[] = []
        let lastPalm = -Infinity
        let lastSwipe = -Infinity
        let swipeLocked = false
        let restAnchor: Sample | null = null
        let pointFrames = 0
        let palmFrames = 0
        let lastInference = -Infinity
        const video = videoRef.current

        const release = () => {
            cancelAnimationFrame(frameId)
            stream?.getTracks().forEach(track => track.stop())
            landmarker?.close()
            if (video && video.srcObject === stream) video.srcObject = null
            stream = null
            landmarker = null
        }

        const resetMotion = () => {
            samples = []
            palmFrames = 0
            restAnchor = null
            swipeLocked = false
        }

        const detect = (now: number) => {
            if (disposed || !video || !landmarker) return
            frameId = requestAnimationFrame(detect)
            if (video.readyState < 2 || video.currentTime === previousVideoTime || now - lastInference < 33) return
            previousVideoTime = video.currentTime
            lastInference = now

            try {
                const hand = landmarker.detectForVideo(video, now).landmarks[0]
                const gesture = hand ? detectGesture(hand) : "none"
                pointFrames = gesture === "point" ? pointFrames + 1 : 0

                if (hand && gesture === "point" && pointFrames >= 3) {
                    previousPoint = smoothPointer(previousPoint, mapPointer(hand[8]))
                    setPointer(previousPoint)
                } else {
                    previousPoint = null
                    setPointer(null)
                }

                // 指差しに切り替えたらスワイプの履歴を破棄する。
                if (gesture === "point") {
                    resetMotion()
                    lastPalm = -Infinity
                    return
                }
                // 短い認識途切れでは履歴を残す。途切れ中は判定しない。
                if (!hand || gesture !== "palm") {
                    palmFrames = 0
                    restAnchor = null
                    if (now - lastPalm > PALM_GRACE) resetMotion()
                    return
                }
                if (now - lastPalm > PALM_GRACE) resetMotion()
                lastPalm = now
                palmFrames++

                // 4つの指の付け根の平均で手の移動を測定する。
                const joints = [5, 9, 13, 17].map(index => hand[index])
                const palm: Sample = {
                    x: 1 - joints.reduce((sum, joint) => sum + joint.x, 0) / joints.length,
                    y: joints.reduce((sum, joint) => sum + joint.y, 0) / joints.length,
                    time: now,
                }

                // 発動後は手を戻す動きで逆方向に発動しないようロック。
                // 250msの静止と500msのクールダウンを満たしたら再受付。
                if (swipeLocked) {
                    if (!restAnchor || Math.hypot(palm.x - restAnchor.x, palm.y - restAnchor.y) > REST_RADIUS) {
                        restAnchor = palm
                    }
                    if (now - lastSwipe >= SWIPE_COOLDOWN && now - restAnchor.time >= REST_TIME) {
                        swipeLocked = false
                        restAnchor = null
                        samples = [palm]
                    }
                    return
                }

                if (now - lastSwipe < SWIPE_COOLDOWN) {
                    samples = []
                    return
                }

                // 固定の起点ではなく、直近700msの移動履歴を利用する。
                samples = samples.filter(sample => now - sample.time <= SWIPE_WINDOW)
                if (palmFrames >= 2) {
                    const start = samples.find(sample => {
                        const dx = palm.x - sample.x
                        const dy = palm.y - sample.y
                        return now - sample.time >= 60 && Math.abs(dx) >= SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * HORIZONTAL_RATIO
                    })
                    if (start) {
                        lastSwipe = now
                        swipeLocked = true
                        restAnchor = palm
                        samples = []
                        if (palm.x - start.x < 0) onNext()
                        else onPrevious()
                        return
                    }
                }
                samples.push(palm)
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
                if (!video) throw new Error("Video element not found")
                const camera = await navigator.mediaDevices.getUserMedia({
                    video: {
                        width: { ideal: 640 },
                        height: { ideal: 480 },
                        frameRate: { ideal: 30 },
                    },
                    audio: false,
                })
                if (disposed) {
                    camera.getTracks().forEach(track => track.stop())
                    return
                }
                stream = camera
                video.srcObject = stream
                await video.play()
                if (disposed) return
                const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision")
                if (disposed) return
                const vision = await FilesetResolver.forVisionTasks("/wasm")
                if (disposed) return
                const model = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: { modelAssetPath: "/models/hand_landmarker.task", delegate: "CPU" },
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

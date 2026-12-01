
export type Point = {
    x: number
    y: number
}

type Landmark = {
    x: number
    y: number
    z: number
}

function distance(a: Landmark, b: Landmark) {
    return Math.hypot(
        a.x - b.x,
        a.y - b.y,
        a.z - b.z
    )
}

function isExtended(
    hand: Landmark[],
    mcp: number,
    pip: number,
    tip: number
) {
    const wrist = hand[0]

    return (
        distance(hand[tip], wrist) >
        distance(hand[pip], wrist) * 1.12 &&
        distance(hand[tip], hand[mcp]) >
        distance(hand[pip], hand[mcp]) * 1.5
    )
}

export function detectGesture(hand: Landmark[]) {
    const index = isExtended(hand, 5, 6, 8)
    const middle = isExtended(hand, 9, 10, 12)
    const ring = isExtended(hand, 13, 14, 16)
    const pinky = isExtended(hand, 17, 18, 20)

    if (index && !middle && !ring && !pinky) {
        return "point"
    }

    if (index && middle && ring && pinky) {
        return "palm"
    }

    return "none"
}

function clamp(value: number) {
    return Math.max(0, Math.min(1, value))
}

export function mapPointer(point: Point): Point {
    const margin = 0.15
    const range = 1 - margin * 2

    return {
        x: clamp((1 - point.x - margin) / range),
        y: clamp((point.y - margin) / range),
    }
}

export function smoothPointer(
    previous: Point | null,
    current: Point,
    alpha = 0.35
): Point {
    if (!previous) return current

    return {
        x: previous.x + (current.x - previous.x) * alpha,
        y: previous.y + (current.y - previous.y) * alpha,
    }
}

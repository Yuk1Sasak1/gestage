
import type { PDFPageProxy } from "pdfjs-dist"
import { pdfjs } from "@/lib/pdf"

export type EffectKind = "zoom" | "underline"

export type TextRegion = {
    id: string
    text: string
    x: number
    y: number
    width: number
    height: number
}

export type EffectRule = {
    id: string
    region: TextRegion
    trigger: string
    kind: EffectKind
}

export function normalizeText(text: string) {
    return text
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[\s、。,.!?！？]/g, "")
}

export async function extractTextRegions(
    page: PDFPageProxy
): Promise<TextRegion[]> {
    const viewport = page.getViewport({ scale: 1 })
    const content = await page.getTextContent()

    const regions: TextRegion[] = []

    content.items.forEach((item, index) => {
        if (!("str" in item)) return

        const text = item.str.trim()
        if (!text || item.width <= 0) return

        const matrix = pdfjs.Util.transform(
            viewport.transform,
            item.transform
        )

        const height = Math.hypot(matrix[2], matrix[3])
        const width = item.width * viewport.scale

        if (height <= 0 || width <= 0) return

        regions.push({
            id: `text-${index}`,
            text,
            x: matrix[4] / viewport.width,
            y: (matrix[5] - height) / viewport.height,
            width: width / viewport.width,
            height: height / viewport.height,
        })
    })

    return regions
}

export function createDefaultRules(
    regions: TextRegion[]
): EffectRule[] {
    return regions
        .filter((region) => {
            const text = normalizeText(region.text)
            return text.length >= 2 && text.length <= 35
        })
        .sort((a, b) => {
            const score = (region: TextRegion) =>
                (/\d/.test(region.text) ? 10 : 0) +
                region.height * 100

            return score(b) - score(a)
        })
        .slice(0, 8)
        .map((region) => ({
            id: region.id,
            region,
            trigger: region.text,
            kind: /\d/.test(region.text)
                ? "zoom"
                : "underline",
        }))
}

export function matchesTrigger(
    transcript: string,
    trigger: string
) {
    const normalizedTrigger = normalizeText(trigger)

    return (
        normalizedTrigger.length > 0 &&
        normalizeText(transcript).includes(normalizedTrigger)
    )
}

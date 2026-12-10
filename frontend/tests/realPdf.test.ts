import assert from "node:assert/strict"
import { test } from "node:test"
import { createCanvas } from "@napi-rs/canvas"
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs"
import { renderThumbnail } from "../src/lib/renderThumbnail.ts"

// A self-contained PDF with a black rectangle on a white portrait page.
function pdfBytes() {
    const stream = "0 0 0 rg 0 0 300 400 re f\n"
    const objects = [
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << >> /Contents 4 0 R >>",
        `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
    ]
    let text = "%PDF-1.4\n"
    const offsets = [0]
    objects.forEach((object, index) => {
        offsets.push(text.length)
        text += `${index + 1} 0 obj\n${object}\nendobj\n`
    })
    const xref = text.length
    text += "xref\n0 5\n0000000000 65535 f \n"
    text += offsets.slice(1).map(offset => `${String(offset).padStart(10, "0")} 00000 n \n`).join("")
    text += `trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
    return new TextEncoder().encode(text).buffer
}

test("real PDF.js renders expected pixels with bounded thumbnail dimensions", async () => {
    const canvas = createCanvas(1, 1)
    const result = await renderThumbnail(
        canvas as unknown as HTMLCanvasElement,
        async () => pdfBytes(),
        data => getDocument({ data, useSystemFonts: false }),
        new AbortController().signal,
    )
    assert.equal(result, true)
    assert.equal(canvas.width, 270)
    assert.equal(canvas.height, 360)
    const context = canvas.getContext("2d")
    assert.deepEqual([...context.getImageData(20, 300, 1, 1).data], [0, 0, 0, 255])
    assert.deepEqual([...context.getImageData(240, 20, 1, 1).data], [255, 255, 255, 255])
})

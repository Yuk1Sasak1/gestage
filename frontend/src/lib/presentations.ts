
import { supabase } from "@/lib/supabase"
import type { EffectRule } from "@/lib/voiceEffects"

export type SavedEffects = Record<number, EffectRule[]>

export type Presentation = {
    id: string
    user_id: string
    title: string
    file_path: string
    effects: SavedEffects
    created_at: string
    updated_at: string
}

export async function savePresentation(
    file: File,
    effects: SavedEffects = {}
) {
    const {
        data: { user },
        error: authError,
    } = await supabase.auth.getUser()

    if (authError) throw authError
    if (!user) throw new Error("ログインが必要です")

    const id = crypto.randomUUID()
    const path = `${user.id}/${id}.pdf`

    const { error: uploadError } = await supabase.storage
        .from("presentations")
        .upload(path, file, {
            contentType: "application/pdf",
            upsert: false,
        })

    if (uploadError) throw uploadError

    const { data, error } = await supabase
        .from("presentations")
        .insert({
            id,
            user_id: user.id,
            title: file.name,
            file_path: path,
            effects,
        })
        .select()
        .single()

    if (error) {
        await supabase.storage
            .from("presentations")
            .remove([path])

        throw error
    }

    return data as Presentation
}

export async function listPresentations() {
    const { data, error } = await supabase
        .from("presentations")
        .select("*")
        .order("updated_at", {
            ascending: false,
        })

    if (error) throw error

    return data as Presentation[]
}

export async function getPresentation(id: string) {
    const { data, error } = await supabase
        .from("presentations")
        .select("*")
        .eq("id", id)
        .single()

    if (error) throw error

    return data as Presentation
}

export async function loadPresentation(
    presentation: Presentation,
    signal?: AbortSignal,
) {
    const { data, error } = await supabase.storage
        .from("presentations")
        .download(presentation.file_path, {}, { signal })

    if (error) throw error

    return new File([data], presentation.title, {
        type: "application/pdf",
    })
}

export async function updateEffects(
    id: string,
    effects: SavedEffects
) {
    const { error } = await supabase
        .from("presentations")
        .update({
            effects,
            updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select("id")
        .single()

    if (error) throw error
}

export async function deletePresentation(
    presentation: Presentation
) {
    const { error: storageError } = await supabase.storage
        .from("presentations")
        .remove([presentation.file_path])

    if (storageError) throw storageError

    const { error } = await supabase
        .from("presentations")
        .delete()
        .eq("id", presentation.id)

    if (error) throw error
}

export const JOIN_FAILURE_MESSAGE =
    "参加できませんでした。参加コードを確認するか、1分ほど待ってから再試行してください。"

export function requireJoinedSession<T extends { id: string }>(data: T | null | undefined): T {
    // PostgreSQL composite NULL may arrive as null or a row with null fields.
    if (!data || typeof data.id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.id)) {
        throw new Error(JOIN_FAILURE_MESSAGE)
    }
    return data
}

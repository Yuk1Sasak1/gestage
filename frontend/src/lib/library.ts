type LibraryItem = { title: string; updated_at: string }

export function selectLibraryItems<T extends LibraryItem>(items: readonly T[], query: string, sort: string): T[] {
    const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase("ja")
    const needle = normalize(query).trim()
    return items.filter(item => normalize(item.title).includes(needle)).sort((a, b) => {
        if (sort === "name") return a.title.localeCompare(b.title, "ja")
        const difference = Date.parse(a.updated_at) - Date.parse(b.updated_at)
        return sort === "old" ? difference : -difference
    })
}

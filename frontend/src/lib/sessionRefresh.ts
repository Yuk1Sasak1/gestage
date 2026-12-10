// One request at a time; retain one trailing refresh for events received in flight.
export function createSessionRefresh<T>(
    load: (page: number) => Promise<T>,
    apply: (value: T, page: number) => void,
    fail: (error: unknown) => void,
    initialPage: number,
) {
    let page = initialPage
    let revision = 0
    let pending = false
    let disposed = false
    let running: Promise<void> | null = null

    async function drain() {
        while (pending && !disposed) {
            pending = false
            const requestedPage = page
            const requestedRevision = revision
            try {
                const value = await load(requestedPage)
                if (!disposed && revision === requestedRevision) {
                    apply(value, requestedPage)
                }
            } catch (error) {
                if (!disposed && revision === requestedRevision) fail(error)
            }
        }
    }

    function refresh(): Promise<void> {
        if (disposed) return Promise.resolve()
        pending = true
        if (!running) {
            running = Promise.resolve().then(drain).finally(() => {
                running = null
                if (pending && !disposed) return refresh()
            })
        }
        return running
    }

    return {
        refresh,
        setPage(next: number) {
            if (disposed || next === page) return
            page = next
            revision++
            void refresh()
        },
        dispose() {
            disposed = true
            pending = false
        },
    }
}

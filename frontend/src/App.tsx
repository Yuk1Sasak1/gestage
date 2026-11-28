import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
function App() {
  const [status, setStatus] = useState("接続確認中")

    useEffect(() => {
      fetch("/api/v1/health")
        .then((response) => {
          if (!response.ok) throw new Error("API error")
          return response.json()
        })
        .then((data) => setStatus(data.status))
        .catch(() => setStatus("接続失敗"))
    }, [])
  
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-white text-black">
      <h1 className="text-5xl font-bold tracking-tight">
        gestage.
      </h1>

      <p className="mt-4 text-gray-500">
        伝えるを、もっと自由に。
      </p>

    <div className="mt-8 flex gap-3">
      <Button>発表を始める</Button>
      <Button variant="outline">発表に参加</Button>
    </div> 
    
     <p className="mt-6 text-sm text-gray-500">
        API接続状態：{status}
     </p> 
    </main>
  )
}

export default App
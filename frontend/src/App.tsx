import { Routes, Route } from "react-router-dom"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { HomePage } from "@/pages/HomePage"
import { PresentPage } from "@/pages/PresentPage"
import { JoinPage } from "@/pages/JoinPage"

function App() {
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/present" element={<PresentPage />} />
        <Route path="/join" element={<JoinPage />} />
      </Routes>
    <Footer />
   </div>
  )
}

export default App
import { Routes, Route } from "react-router-dom"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { HomePage } from "@/pages/HomePage"
import { PresentPage } from "@/pages/PresentPage"

function App() {
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/present" element={<PresentPage />} />
      </Routes>
    <Footer />
   </div>
  )
}

export default App
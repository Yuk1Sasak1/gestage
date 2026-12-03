import { Routes, Route } from "react-router-dom"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { HomePage } from "@/pages/HomePage"
import { PresentPage } from "@/pages/PresentPage"
import { JoinPage } from "@/pages/JoinPage"
import { LoginPage } from "@/pages/LoginPage"
import { RegisterPage } from "@/pages/RegisterPage"
import { ForgotPasswordPage } from "@/pages/ForgotPasswordPage"
import { LibraryPage } from "@/pages/LibraryPage"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { SavedPresentationPage } from "@/pages/SavedPresentationPage"
import { ResetPasswordPage } from "@/pages/ResetPasswordPage"
import { AudiencePage } from "@/pages/AudiencePage"

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />



      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route
          path="/present"
          element={
            <ProtectedRoute>
              <PresentPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/present/:id"
          element={
            <ProtectedRoute>
              <SavedPresentationPage />
            </ProtectedRoute>
          }
        />

        <Route path="/join" element={<JoinPage />} />
        <Route
          path="/audience/:id"
          element={<AudiencePage />}
        />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/reset-password"
          element={<ResetPasswordPage />}
        />

        <Route
          path="/library"
          element={
            <ProtectedRoute>
              <LibraryPage />
            </ProtectedRoute>
          }
        />
      </Routes>



      <Footer />
    </div>
  )
}

export default App

import { lazy, Suspense } from "react"
import { Routes, Route, useLocation } from "react-router-dom"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { HomePage } from "@/pages/HomePage"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"

const PrivacyPage = lazy(() => import("@/pages/PrivacyPage").then(module => ({ default: module.PrivacyPage })))
const PresentPage = lazy(() => import("@/pages/PresentPage").then(module => ({ default: module.PresentPage })))
const JoinPage = lazy(() => import("@/pages/JoinPage").then(module => ({ default: module.JoinPage })))
const LoginPage = lazy(() => import("@/pages/LoginPage").then(module => ({ default: module.LoginPage })))
const RegisterPage = lazy(() => import("@/pages/RegisterPage").then(module => ({ default: module.RegisterPage })))
const ForgotPasswordPage = lazy(() => import("@/pages/ForgotPasswordPage").then(module => ({ default: module.ForgotPasswordPage })))
const LibraryPage = lazy(() => import("@/pages/LibraryPage").then(module => ({ default: module.LibraryPage })))
const SavedPresentationPage = lazy(() => import("@/pages/SavedPresentationPage").then(module => ({ default: module.SavedPresentationPage })))
const ResetPasswordPage = lazy(() => import("@/pages/ResetPasswordPage").then(module => ({ default: module.ResetPasswordPage })))
const AudiencePage = lazy(() => import("@/pages/AudiencePage").then(module => ({ default: module.AudiencePage })))

function App() {
  const isHome = useLocation().pathname === "/"

  return (
    <div className="min-h-screen flex flex-col">
      {!isHome && <Header />}



      <Suspense fallback={<main role="status" className="flex-1 p-10 text-center text-neutral-500">読み込み中...</main>}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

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
      </Suspense>



      {!isHome && <Footer />}
    </div>
  )
}

export default App

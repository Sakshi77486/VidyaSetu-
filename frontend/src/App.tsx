import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { ParentRegistrationPage } from './pages/ParentRegistrationPage';
import { TutorRegistrationPage } from './pages/TutorRegistrationPage';
import { MaterialsPage } from './pages/MaterialsPage';
import { SuccessPage } from './pages/SuccessPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { AccountPage } from './pages/AccountPage';
import { ParentDashboardPage } from './pages/ParentDashboardPage.tsx';
import { TutorDashboardPage } from './pages/TutorDashboardPage.tsx';
import { ensureSeeded } from './utils/storage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

export default function App() {
  useEffect(() => {
    ensureSeeded();
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                
                <Route
                  path="/account"
                  element={
                    <ProtectedRoute>
                      <AccountPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/parent-dashboard"
                  element={
                    <ProtectedRoute allowedRole="parent">
                      <ParentDashboardPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/tutor-dashboard"
                  element={
                    <ProtectedRoute allowedRole="tutor">
                      <TutorDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/parent" element={<ParentRegistrationPage />} />
                <Route path="/tutor" element={<TutorRegistrationPage />} />
                <Route path="/materials" element={<MaterialsPage />} />
                <Route path="/success" element={<SuccessPage />} />
                <Route
                  path="/parent-dashboard"
                  element={
                    <ProtectedRoute allowedRole="parent">
                      <ParentDashboardPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/tutor-dashboard"
                  element={
                    <ProtectedRoute allowedRole="tutor">
                      <TutorDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRole="admin">
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/terms" element={<LegalPage mode="terms" />} />
                <Route path="/privacy" element={<LegalPage mode="privacy" />} />
                <Route path="/refund" element={<LegalPage mode="refund" />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </main>
            <Footer />
            <WhatsAppButton />
          </div>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

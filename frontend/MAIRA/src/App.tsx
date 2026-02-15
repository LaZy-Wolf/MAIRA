import { Routes, Route, Navigate } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { ChatArea } from "./components/ChatArea";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ThreadProvider } from "./context/ThreadContext";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import { PaperWriter } from "./pages/PaperWriter";
import { Toaster } from "sonner";

function ChatLayout() {
  return (
    <div className="flex h-screen w-full bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-hidden">
      <ErrorBoundary fallbackTitle="Sidebar failed to load">
        <Sidebar />
      </ErrorBoundary>
      <ErrorBoundary fallbackTitle="Chat area failed to load">
        <ChatArea />
      </ErrorBoundary>
    </div>
  );
}

function ThemedToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      position="top-center"
      theme={theme === 'light' ? 'light' : 'dark'}
      toastOptions={{
        style: {
          background: theme === 'light' ? '#ffffff' : '#1a1a1a',
          border: theme === 'light' ? '1px solid rgba(0,0,0,0.1)' : '1px solid rgba(255,255,255,0.1)',
          color: theme === 'light' ? '#111827' : '#fff',
          fontSize: '14px',
        },
      }}
      richColors
      closeButton
    />
  );
}

function App() {
  return (
    <ErrorBoundary fallbackTitle="Application error">
      <ThemeProvider>
      <AuthProvider>
        <ThemedToaster />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/paper-writer" element={
            <ProtectedRoute>
              <PaperWriter />
            </ProtectedRoute>
          } />

          {/* Protected chat routes */}
          <Route
            path="/chat/:threadId?"
            element={
              <ProtectedRoute>
                <ThreadProvider>
                  <ChatLayout />
                </ThreadProvider>
              </ProtectedRoute>
            }
          />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
  import { useEffect } from "react";
  import { fetchProfile } from "./store/useProfile";

  // Импорт страниц (проверь, чтобы пути совпадали с твоей структурой)
  import Login from "./pages/auth/Login";
  import Register from "./pages/auth/Register";
  import Home from "./pages/Home";
  import UserProfile from "./pages/profile/useProfile";
  import Messages from "./pages/messages/Messages";
  import Jobs from "./pages/Jobs";
  import Friends from "./pages/friends/Friends";
  import Settings from "./pages/settings/Settings";
  import CreatePostModal from './components/CreatePostModal';
  import MobileNav from './components/layout/MobileNav';
  import { useThemeStore } from "./store/useThemeStore";

  // Компонент для защиты роутов
  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const token = localStorage.getItem("token");
    if (!token) return <Navigate to="/login" replace />;
    return <>{children}</>;
  };

  function App() {
    const token = localStorage.getItem("token");
    const theme = useThemeStore((state) => state.theme);

    useEffect(() => {
      const userId = localStorage.getItem("userId");
      if (userId) {
        fetchProfile(userId);
      }
    }, []);

    return (
      <Router>
        <div className={`App font-sans min-h-screen transition-colors duration-300 ${
          theme === 'dark' ? 'bg-[#18191a] text-[#e4e6eb]' : 'bg-[#f0f2f5] text-[#050505]'
        }`}>
          <CreatePostModal />
          {token && <MobileNav />}
          <Routes>
            {/* Публичные страницы */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Защищенные страницы (доступны только с токеном) */}
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              } 
            />
            
            <Route path="/profile/:id" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
            <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
            <Route path="/jobs" element={<ProtectedRoute><Jobs /></ProtectedRoute>} />
            <Route path="/friends" element={<ProtectedRoute><Friends /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />


          

            {/* Редирект для всех остальных путей */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    );
  }

export default App;
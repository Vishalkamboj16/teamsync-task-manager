import {
  useEffect,
  useState,
} from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import {
  motion,
  AnimatePresence,
} from 'framer-motion';

import Navbar from './components/Navbar';

import LoginPage from './pages/LoginPage';

import SignupPage from './pages/SignupPage';

import DashboardPage from './pages/DashboardPage';

import ProjectsPage from './pages/ProjectsPage';

import TasksPage from './pages/TasksPage';

import TeamsPage from './pages/TeamsPage';

import TeamDetailsPage from './pages/TeamDetailsPage';

import PendingRequestsPage from './pages/PendingRequestsPage';

// =====================================
// APP CONTENT
// =====================================

function AppContent({
  user,
  setUser,
  handleLogout,
}) {
  const location =
    useLocation();

  return (
    <AnimatePresence mode="wait">
      {!user ? (
        <Routes
          location={location}
          key="auth"
        >
          {/* LOGIN */}
          <Route
            path="/login"
            element={
              <LoginPage
                onLogin={setUser}
              />
            }
          />

          {/* SIGNUP */}
          <Route
            path="/signup"
            element={<SignupPage />}
          />

          {/* REDIRECT */}
          <Route
            path="*"
            element={
              <Navigate
                to="/login"
                replace
              />
            }
          />
        </Routes>
      ) : (
        <div className="min-h-screen bg-[#F8FAFC] flex">
          {/* SIDEBAR */}
          <Navbar
            user={user}
            onLogout={handleLogout}
          />

          {/* MAIN CONTENT */}
          <main className="flex-1 overflow-y-auto h-screen relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{
                  opacity: 0,
                  y: 10,
                  filter: 'blur(10px)',
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  filter: 'blur(0px)',
                }}
                exit={{
                  opacity: 0,
                  y: -10,
                  filter: 'blur(10px)',
                }}
                transition={{
                  duration: 0.35,
                  ease: [
                    0.22,
                    1,
                    0.36,
                    1,
                  ],
                }}
                className="min-h-full"
              >
                <Routes
                  location={location}
                >
                  {/* DASHBOARD */}
                  <Route
                    path="/"
                    element={
                      <DashboardPage
                        user={user}
                      />
                    }
                  />

                  {/* TEAMS */}
                  <Route
                    path="/teams"
                    element={
                      <TeamsPage
                        user={user}
                      />
                    }
                  />

                  {/* TEAM DETAILS */}
                  <Route
                    path="/teams/:id"
                    element={
                      <TeamDetailsPage
                        user={user}
                      />
                    }
                  />

                  {/* PENDING REQUESTS */}
                  <Route
                    path="/pending-requests"
                    element={
                      <PendingRequestsPage
                        user={user}
                      />
                    }
                  />

                  {/* PROJECTS */}
                  <Route
                    path="/projects"
                    element={
                      <ProjectsPage
                        user={user}
                      />
                    }
                  />

                  {/* TASKS */}
                  <Route
                    path="/tasks"
                    element={
                      <TasksPage
                        user={user}
                      />
                    }
                  />

                  {/* FALLBACK */}
                  <Route
                    path="*"
                    element={
                      <Navigate
                        to="/"
                        replace
                      />
                    }
                  />
                </Routes>
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      )}
    </AnimatePresence>
  );
}

// =====================================
// MAIN APP
// =====================================

export default function App() {
  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  // =====================================
  // CHECK AUTH
  // =====================================

  const checkUser = async () => {
    try {
      const res = await fetch(
        '/api/auth/me',
        {
          credentials:
            'include',
        }
      );

      const data =
        await res.json();

      setUser(data.user || null);
    } catch (err) {
      console.error(err);

      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkUser();
  }, []);

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout =
    async () => {
      try {
        await fetch(
          '/api/auth/logout',
          {
            method: 'POST',

            credentials:
              'include',
          }
        );
      } catch (err) {
        console.error(err);
      }

      setUser(null);
    };

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0B0D11] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>

          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
            Synchronizing...
          </span>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AppContent
        user={user}
        setUser={setUser}
        handleLogout={
          handleLogout
        }
      />
    </BrowserRouter>
  );
}
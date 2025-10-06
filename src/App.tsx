import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { TimerProvider } from "@/contexts/TimerContext";
import { SubjectsProvider } from "@/contexts/SubjectsContext";
import Layout from "@/components/Layout/Layout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Leaderboard from "./pages/Leaderboard";
import Tasks from "./pages/Tasks";
import Groups from "./pages/Groups";
import Settings from "./pages/Settings";
import Pomodoro from "./pages/Pomodoro";
import NotFound from "./pages/NotFound";
import Register from "./pages/Register";
import Login from "./pages/Login";
import { RequireAuth } from "@/components/RequireAuth";
import PublicProfilePage from './pages/PublicProfilePage';
import Welcome from './pages/Welcome';
import BooksPapers from "./pages/books-papers";
import GroupAdminPanel from "./pages/GroupAdminPanel";
import Yoh from './pages/Yoh';
import Profile from './pages/Profile';
import StreakPage from './pages/Streak';

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <TimerProvider>
            <AuthProvider>
              <SubjectsProvider>
                <Toaster />
                <Sonner />
                <BrowserRouter>
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/streak" element={<StreakPage />} />
                    <Route
                      path="*"
                      element={
                        <Layout>
                          <Routes>
                            <Route path="/welcome" element={<Welcome />} />
                            <Route path="/yoh" element={<Yoh />} />
                            {/* Protected routes */}
                            <Route
                              path="/*"
                              element={
                                <RequireAuth>
                                  <Routes>
                                    <Route path="/" element={<Home />} />
                                    <Route path="/dashboard" element={<Dashboard />} />
                                    <Route path="/books-papers" element={<BooksPapers />} />
                                    <Route path="/leaderboard" element={<Leaderboard />} />
                                    <Route path="/tasks" element={<Tasks />} />
                                    <Route path="/groups" element={<Groups />} />
                                    <Route path="/groups/:groupName" element={<Groups />} />
                                    <Route path="/groups/:groupName/admin-panel" element={<GroupAdminPanel />} />
                                    <Route path="/settings" element={<Settings />} />
                                    <Route path="/pomodoro" element={<Pomodoro />} />
                                    <Route path="/profile" element={<Profile />} />
                                    <Route path="/:username" element={<PublicProfilePage />} />
                                    <Route path="*" element={<NotFound />} />
                                  </Routes>
                                </RequireAuth>
                              }
                            />
                          </Routes>
                        </Layout>
                      }
                    />
                  </Routes>
                </BrowserRouter>
              </SubjectsProvider>
            </AuthProvider>
          </TimerProvider>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;

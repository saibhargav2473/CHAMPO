import { useContext, useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { AuthContext } from "./contexts/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Account from "./pages/Account";
import Directory from "./pages/ParticipantDashboard";
import Details from "./pages/TournamentDetails";
import { ToastProvider } from "./components/Toast";
export default function App() {
  const { pathname, hash } = useLocation();
  const { user } = useContext(AuthContext);
  useEffect(() => {
    const section = hash && document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return (
    <ToastProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Account key="choose" />} />
          {["organizer", "participant"].map((role) => (
            <Route
              key={role}
              path={"/login/" + role}
              element={<Account key={role} signInRole={role} />}
            />
          ))}
          <Route path="/register" element={<Account signup key="signup" />} />
          <Route path="/tournaments" element={<Directory />} />
          <Route path="/tournaments/:id" element={<Details />} />
          {["organizer", "participant"].map((role) => (
            <Route
              key={role}
              path={"/" + role}
              element={
                <ProtectedRoute role={role}>
                  <Directory manage={role === "organizer"} key={role} />
                </ProtectedRoute>
              }
            />
          ))}
          <Route
            path="*"
            element={
              <div className="wrap section">
                <h1>Page not found</h1>
                <Link to="/">Return home</Link>
              </div>
            }
          />
        </Routes>
      </main>
      {pathname !== "/" && (
        <footer>
          <div className="wrap row">
            <strong>© {new Date().getFullYear()} Champo</strong>
            <Link to="/tournaments">Tournaments</Link>
            <Link to={user ? "/" + user.role : "/login"}>
              {user ? "Dashboard" : "Sign in"}
            </Link>
          </div>
        </footer>
      )}
    </ToastProvider>
  );
}

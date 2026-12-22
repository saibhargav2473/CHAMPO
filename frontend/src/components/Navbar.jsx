import { useContext, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, ArrowUpRight } from "lucide-react";
import { AuthContext } from "../contexts/AuthContext";
export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const home = useLocation().pathname === "/";
  const navigate = useNavigate();
  return (
    <header
      className="match-nav"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="wrap bar">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <img src="/champo.svg" alt="" />
          Champo
        </Link>
        <button
          aria-label="Navigation menu"
          aria-expanded={open}
          className="menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "expanded" : ""} onClick={() => setOpen(false)}>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/tournaments">Tournaments</NavLink>
          {home && <a href="#how">How it works</a>}
          {user ? (
            <>
              <NavLink to={"/" + user.role}>Dashboard</NavLink>
              <span className="push username">{user.name}</span>
              <button
                className="outline"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                <LogOut />
                Sign out
              </button>
            </>
          ) : (
            <>
              {!home && (
                <Link to="/register?role=organizer">Host a tournament</Link>
              )}
              <Link className="push" to="/login">
                Sign in
              </Link>
              <Link className="btn" to="/register">
                Get started <ArrowUpRight />
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

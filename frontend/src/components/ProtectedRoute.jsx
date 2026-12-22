import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { user } = useContext(AuthContext);
  if (user && user.role === role) return children;
  return (
    <section className="wrap section">
      <div className="empty">
        <h1>{user ? "Access denied" : "Sign in required"}</h1>
        <p>
          {user
            ? `You’re signed in as ${user.role === "organizer" ? "an organizer" : "a participant"}. This dashboard is for ${role}s only.`
            : `Sign in with your ${role} account to view this dashboard.`}
        </p>
        <Link className="btn" to={user ? "/" + user.role : "/login/" + role}>
          {user ? "My dashboard" : "Sign in"}
        </Link>
      </div>
    </section>
  );
}

import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, UserRound, Trophy } from "lucide-react";
import API from "../api";
import { AuthContext } from "../contexts/AuthContext";
export default function Account({ signup, signInRole }) {
  const { state, search } = useLocation();
  const navigate = useNavigate();
  const { user, login } = useContext(AuthContext);
  const [signupRole, setRole] = useState(
    new URLSearchParams(search).get("role") === "organizer"
      ? "organizer"
      : "participant",
  );
  const role = signInRole || signupRole;
  const [visible, show] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) {
    return (
      <section className="wrap section">
        <div className="empty">
          <h1>Already signed in</h1>
          <p>Sign out first to use a different account.</p>
          <Link className="btn" to={"/" + user.role}>My dashboard</Link>
        </div>
      </section>
    );
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = Object.fromEntries(new FormData(e.currentTarget));
    form.email = form.email.trim();
    try {
      const { data } = await API.post(
        signup ? "/auth/signup" : "/auth/login/" + role,
        signup ? { ...form, role } : form,
      );
      login(data.token, data.user);
      const destination =
        data.user.role === "participant" && state?.tournamentId
          ? "/tournaments/" + encodeURIComponent(state.tournamentId)
          : "/" + data.user.role;
      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to connect. Please try again.",
      );
      setBusy(false);
    }
  }
  if (!signup && !signInRole) {
    return (
      <section className="account wrap">
        <div className="court" />
        <div className="choose-login">
          <h1>Sign in to Champo</h1>
          <p>Choose the role you used when you created your account.</p>
          <Link className="btn" to="/login/participant" state={state}><UserRound />Participant sign in <ArrowRight /></Link>
          <Link className="outline" to="/login/organizer" state={state}><Trophy />Organizer sign in <ArrowRight /></Link>
          <Link to="/register" state={state}>Create account</Link>
          <Link to="/tournaments">Continue as guest</Link>
        </div>
      </section>
    );
  }
  return (
    <section className="account wrap">
      <div className="court" />
      <form onSubmit={submit}>
        <h1>{signup ? "Create your account" : role === "organizer" ? "Organizer sign in" : "Participant sign in"}</h1>
        <p>
          {role === "participant" && state?.tournamentId
            ? "Use a participant account to register for this tournament."
            : signup
              ? "Choose how you’ll use Champo."
              : role === "organizer" ? "Manage tournaments and player registrations." : "Find tournaments and register to play."}
        </p>
        {!signup && (
          <div className="switch">
            {["participant", "organizer"].map(r => (
              <Link className="outline" key={r} to={"/login/" + r} state={state} aria-current={r === role ? "page" : undefined}>
                {r === "participant" ? <UserRound /> : <Trophy />} {r}
              </Link>
            ))}
          </div>
        )}
        {signup && (
          <>
            <div className="switch">
              {["participant", "organizer"].map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={r === role}
                  onClick={() => {setRole(r); setError("")}}
                >
                  {r === "participant" ? <UserRound /> : <Trophy />}
                  {r}
                </button>
              ))}
            </div>
            <small>
              {role === "participant"
                ? "Find tournaments and register to play."
                : "Create tournaments and manage registrations."}
            </small>
            <label>
              Full name
              <input
                name="name"
                autoComplete="name"
                required
                pattern=".*\S.*"
              />
            </label>
          </>
        )}
        <label>
          Email address
          <input type="email" name="email" autoComplete={signup ? "email" : "username"}
            aria-describedby={signup ? "email-guidance" : undefined} required />
          {signup && <small id="email-guidance">Use a valid email address you can access. You will need it to sign in.</small>}
        </label>
        <label>
          Password
          <div className="password">
            <input
              name="password"
              type={visible ? "text" : "password"}
              required
              autoComplete={signup ? "new-password" : "current-password"}
            />
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => show(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </label>
        {error && <div role="alert">{error}</div>}
        <button disabled={busy} className="btn">
          {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}{" "}
          <ArrowRight />
        </button>
        <p>
          {signup ? "Already have an account?" : "New to Champo?"}{" "}
          <Link state={state} to={signup ? "/login/" + role : "/register?role=" + role}>
            {signup ? "Sign in as " + role : "Create " + role + " account"}
          </Link>
        </p>
        <Link className="outline" to="/tournaments">
          Continue as guest
        </Link>
      </form>
    </section>
  );
}

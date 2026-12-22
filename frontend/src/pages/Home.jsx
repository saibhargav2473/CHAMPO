import { createElement, useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  ArrowUp,
  MapPin,
  Plus,
  CalendarDays,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  Users,
  Check,
  ChevronDown,
} from "lucide-react";
import { AuthContext } from "../contexts/AuthContext";
import { sports, SportPhoto } from "../components/SportPhoto";
import API from "../api";
import "./Home.css";

const posters = [
  {
    sport: "Cricket",
    image: "/dhoni-follow-through.jpg",
    alt: "MS Dhoni finishing a helicopter shot with his bat raised high in one hand",
  },
  {sport: "Badminton", image: "/badminton.jpg", alt: "Badminton player returning a shot"},
  {sport: "Football", image: "/chhetri.jpg", alt: "Illustrated poster of Sunil Chhetri playing football"},
];
const questions = [
  [
    "Can I browse without signing in?",
    "Yes. Browse the full schedule and open any tournament as a guest. When you register, sign in as a participant and confirm your place on the event page.",
  ],
  [
    "Which account should I choose?",
    "Choose participant to play, or organizer to publish and manage events. Organizer accounts can’t enter tournaments, including those run by other organizers. Each account needs a unique email address.",
  ],
  [
    "Who can see the player list?",
    "Only the organizer who created the tournament can open its roster. Other visitors see the number of registered players.",
  ],
  [
    "What does “Demo” mean?",
    "These are practice listings. You can try the registration flow, but no real match is scheduled.",
  ],
];

function Poster({ user }) {
  const [index, show] = useState(0);
  const { sport, image, alt } = posters[index];
  const host = user ? "/" + user.role : "/register?role=organizer";
  return (
    <section className="pitch wrap" id="top" aria-label="Sports spotlight">
      <div className="pitch-copy">
        <div className="kicker">
          <i />
          Local tournaments across India
        </div>
        <h1>
          Find your
          <br />
          next <em>game.</em>
        </h1>
        <p>
          Find local tournaments, register to play, or host a competition of your own.
        </p>
        <div className="pitch-buttons">
          <Link className="btn" to="/tournaments">
            Explore tournaments <ArrowRight />
          </Link>
          <Link className="outline" to={host}>
            {user ? "My dashboard" : "Host a tournament"}
            <ArrowUpRight />
          </Link>
        </div>
        <div className="poster-controls">
          <button
            onClick={() => show((index + posters.length - 1) % posters.length)}
            aria-label="Previous sport"
          >
            <ArrowLeft />
          </button>
          <button onClick={() => show((index + 1) % posters.length)} aria-label="Next sport">
            <ArrowRight />
          </button>
          <span aria-hidden="true">
            0{index + 1} <b>/</b> 03
          </span>
          <Link aria-live="polite" to={"/tournaments?sport=" + sport}>
            {sport}
            <ArrowUpRight />
          </Link>
        </div>
      </div>
      <Link
        className="poster"
        aria-label={"Explore " + sport + " tournaments"}
        to={"/tournaments?sport=" + sport}
      >
        <img
          key={sport}
          src={image}
          alt={alt}
          fetchPriority="high"
          width="1254"
          height="1254"
        />
      </Link>
    </section>
  );
}

const symbols = {
  Cricket: (
    <>
      <path d="m4 17 11-11 4 4-11 11H4zM17 8l5-5" />
      <circle cx="18" cy="18" r="3" />
    </>
  ),
  Football: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m12 7 5 4-2 5H9l-2-5zM12 7V2M7 11 2 9m15 2 5-2M9 16l-3 4m9-4 3 4" />
    </>
  ),
  Badminton: (
    <>
      <path d="M3 5Q12 2 21 5L15 17H9zM9 17v1a3 3 0 0 0 6 0v-1M9 4l2 13m4-13-2 13M6 10h12" />
    </>
  ),
  Basketball: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M5 5l14 14M5 19 19 5M2 11q10 1 11 11M11 2q1 10 11 11" />
    </>
  ),
  Tennis: (
    <>
      <ellipse cx="14" cy="10" rx="6.7" ry="9" transform="rotate(43 14 10)" />
      <path d="m10 18-8 4 4-8m0 4-4 4" />
    </>
  ),
  Volleyball: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 12Q8 6 13 2m-1 10q6-2 9 4m-9-4q-2 6-9 5M7 4q-2 7 3 11m5-12q0 5 7 9M6 20q6 0 10-7" />
    </>
  ),
};
function SportRail({ selected, onSelect }) {
  return (
    <div className="sport-strip">
      <div
        className="wrap"
        role="group"
        aria-label="Filter upcoming tournaments by sport"
      >
        {["All sports", ...sports].map((s) => (
          <button
            key={s}
            aria-pressed={selected === s}
            onClick={() => onSelect(s)}
          >
            {symbols[s] ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                {symbols[s]}
              </svg>
            ) : (
              <LayoutGrid />
            )}
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function Schedule() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("loading");
  const [version, retry] = useState(0);
  const [sport, select] = useState("All sports");
  const [location, setLocation] = useState("");
  const [limit, setLimit] = useState(4);
  const schedule = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    API.get("/tournaments", { signal: controller.signal, timeout: 12000 })
      .then(({ data }) => {
        const today = new Date().setHours(0, 0, 0, 0);
        setEvents(
          data
            .filter((t) => new Date(t.date) >= today)
            .sort((a, b) => new Date(a.date) - new Date(b.date)),
        );
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [version]);
  const matches = events.filter(
    (t) =>
      (sport === "All sports" ||
        t.sport.toLowerCase() === sport.toLowerCase()) &&
      (!location || t.location === location),
  );
  const locations = [
    ...new Set(events.map((t) => t.location).filter(Boolean)),
  ].sort();
  function pick(s) {
    select(s);
    setLimit(4);
    schedule.current.scrollIntoView({ block: "start" });
  }
  return (
    <section ref={schedule} id="schedule">
      <SportRail selected={sport} onSelect={pick} />
      <div className="wrap chapter reveal">
        <div className="board-heading">
          <h2>Upcoming tournaments</h2>
          <label className="state-filter">
            <MapPin />
            <select
              aria-label="Filter by state"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setLimit(4);
              }}
            >
              <option value="">All states</option>
              {locations.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            <ChevronDown />
          </label>
          <Link to="/tournaments" className="text-link">
            View all <ArrowUpRight />
          </Link>
        </div>
        <div aria-live="polite" className="sr-only">
          {matches.length} upcoming tournaments for {sport} {location}
        </div>
        {status === "loading" ? (
          <p className="empty" role="status">
            Loading the schedule…
          </p>
        ) : status === "error" ? (
          <div className="empty" role="alert">
            We couldn’t load the schedule.
            <button
              className="outline"
              onClick={() => {
                setStatus("loading");
                retry(version + 1);
              }}
            >
              Try again
            </button>
          </div>
        ) : matches.length ? (
          <div key={sport + location} className="fixtures">
            {matches.slice(0, limit).map((t) => {
              const date = new Date(t.date);
              return (
                <Link
                  className="fixture"
                  key={t._id}
                  to={"/tournaments/" + t._id}
                >
                  <time dateTime={t.date}>
                    {date.getDate()}
                    <span>
                      {date.toLocaleString("en-IN", { month: "short" })}
                    </span>
                  </time>
                  <div className="thumb">
                    {t.imageUrl ? (
                      <img
                        loading="lazy"
                        src={new URL(t.imageUrl, API.defaults.baseURL).href}
                        alt=""
                      />
                    ) : (
                      <SportPhoto sport={t.sport} />
                    )}
                  </div>
                  <div className="event-name">
                    <small>{t.sport}</small>
                    <h3>{t.title}</h3>
                  </div>
                  <div className="place">
                    <MapPin />
                    {t.location}
                  </div>
                  <div className="start">
                    {date.toLocaleTimeString("en-IN", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </div>
                  <ArrowUpRight />
                </Link>
              );
            })}
            {limit < matches.length && (
              <button
                className="more outline"
                onClick={() => setLimit(limit + 4)}
              >
                Show more <Plus />
              </button>
            )}
          </div>
        ) : (
          <div className="empty">
            <CalendarDays />
            <h3>
              No upcoming tournaments{" "}
              {sport !== "All sports" ? "for " + sport : ""}
            </h3>
            {location || sport !== "All sports" ? (
              <button
                className="outline"
                onClick={() => {
                  setLocation("");
                  pick("All sports");
                }}
              >
                Clear filters
              </button>
            ) : (
              <p>New events will appear as organizers publish them.</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function Guide({ user }) {
  const [host, setHost] = useState(user?.role === "organizer");
  const steps = host
    ? [
        [
          Plus,
          "Create a tournament",
          "Choose a sport, state and start time. Add the venue and rules to your description.",
        ],
        [
          CalendarDays,
          "Publish the listing",
          "Your tournament appears in the public directory alongside events from other organizers.",
        ],
        [
          Users,
          "Manage your roster",
          "Open Details & roster on your dashboard to see who has signed up.",
        ],
      ]
    : [
        [
          Search,
          "Find your sport",
          "See which competitions are coming up near you. You can explore as a guest.",
        ],
        [
          SlidersHorizontal,
          "Check the details",
          "Filter by state and sport, then open an event to see the format, start time and organizer.",
        ],
        [
          Check,
          "Register to play",
          "Sign in as a participant, return to the event and select Register to confirm.",
        ],
      ];
  return (
    <section id="how">
      <div className="wrap chapter split reveal">
        <div>
          <div className="kicker">
            <i />
            How it works
          </div>
          <h2>Play or host.</h2>
          <div className="roles" role="group" aria-label="How to use Champo">
            <button aria-pressed={!host} onClick={() => setHost(false)}>
              For players
            </button>
            <button aria-pressed={host} onClick={() => setHost(true)}>
              For organizers
            </button>
          </div>
        </div>
        <div className="steps" key={String(host)}>
          {steps.map(([Icon, title, description]) => (
            <div key={title}>
              {createElement(Icon)}
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </div>
          ))}
          {host && user?.role === "participant" ? (
            <p>Hosting requires a separate organizer account.</p>
          ) : (
            <Link
              className="text-link"
              to={
                host
                  ? user
                    ? "/organizer"
                    : "/register?role=organizer"
                  : "/tournaments"
              }
            >
              {host
                ? user
                  ? "Organizer dashboard"
                  : "Create organizer account"
                : "Browse tournaments"}
              <ArrowRight />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { user } = useContext(AuthContext);
  const ref = useRef(null);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("entered");
          observer.unobserve(entry.target);
        }
      }),
    );
    ref.current
      .querySelectorAll(".reveal")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div className="matchday" ref={ref}>
      <Poster user={user} />
      <Schedule />
      <Guide user={user} />
      <section className="wrap chapter split reveal" id="questions">
        <h2>Common questions</h2>
        <div>
          {questions.map(([q, a]) => (
            <details key={q} name="help">
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <footer>
        <div className="wrap">
          <Link to={user ? "/" + user.role : "/tournaments"} className="finish">
            {user ? "Open dashboard" : "Find a tournament"}
            <ArrowUpRight />
          </Link>
          <div className="foot">
            <strong>© {new Date().getFullYear()} Champo</strong>
            <a href="#schedule">Schedule</a>
            <a href="#how">How it works</a>
            {!user && <Link to="/login">Sign in</Link>}
            <a href="#top">
              Back to top <ArrowUp />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

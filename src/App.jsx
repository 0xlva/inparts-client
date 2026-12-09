import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Login from "./pages/Login.jsx";
import Search from "./pages/Search.jsx";
import Browse from "./pages/Browse.jsx";
import Home from "./pages/Home.jsx";
import PartPage from "./pages/PartPage.jsx";
import { House, Wrench, List } from "lucide-react";
import Toaster from "./Toast.jsx";

export default function App() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const bare = pathname === "/login";
  useEffect(() => {
    const preload = () => {
      new Image().src = "/rarri.webp";
    };
    if ("requestIdleCallback" in window) requestIdleCallback(preload);
    else setTimeout(preload, 2000);
  }, []);
  useEffect(() => setOpen(false), [pathname]); // close after navigating
  return (
    <>
      {!bare && (
        <header className="nav">
          <div className="nav-inner">
            <Link to="/" className="brand">
              <span className="logo">⚙</span> Car Parts
            </Link>
            <button
              className="nav-toggle"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
              aria-expanded={open}
            >
              {open ? "✕" : "☰"}
            </button>
            <div className={`nav-menu ${open ? "open" : ""}`}>
              <NavLink to="/" end>
                <House size={16} />
                Home
              </NavLink>
              <NavLink to="/search">
                <Wrench size={16} />
                Parts
              </NavLink>
              <NavLink to="/browse/manufacturers">
                <List size={16} />
                Browse
              </NavLink>
              <span className="spacer" />
              {user ? (
                <>
                  <span className="nav-user">{user.name}</span>
                  <span className={`tag role ${user.role}`}>{user.role}</span>
                  <button className="ghost" onClick={logout}>
                    Log out
                  </button>
                </>
              ) : (
                <Link to="/login" className="btn">
                  Log in
                </Link>
              )}
            </div>
          </div>
        </header>
      )}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/part/:id" element={<PartPage />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/browse"
            element={<Navigate to="/browse/manufacturers" replace />}
          />
          <Route path="/browse/*" element={<Browse />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
      {!bare && (
        <footer className="foot">
          <img src="/cluster_bmw.jpg" alt="" className="foot-img" />
          <div className="foot-content">
            <div>
              <strong>⚙ Car Parts</strong>
              <p>
                Find parts that fit your exact car, or list your own for sale.
              </p>
            </div>
            <div>
              <strong>Contact</strong>
              <ul>
                <li>
                  <a href="mailto:info@parts.com">info@parts.com</a>
                </li>
                <li>+370 685 21052</li>
                <li>Kowno, Lithuania</li>
                <li>Mon–Fri, 8:00–18:00</li>
              </ul>
            </div>
            <nav aria-label="Footer">
              <strong>Pages</strong>
              <ul>
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/search">Parts</Link>
                </li>
                <li>
                  <Link to="/browse/manufacturers">Browse</Link>
                </li>
                {!user && (
                  <li>
                    <Link to="/login">Log in</Link>
                  </li>
                )}
              </ul>
            </nav>
          </div>
          <div className="foot-copy">© 2026 Car Parts</div>
        </footer>
      )}
      <Toaster />
    </>
  );
}

import React, { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";

function applyTheme(theme) {
  if (theme === "dark") document.documentElement.classList.add("dark");
  else document.documentElement.classList.remove("dark");
}

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { token, user } = useSelector((s) => s.auth);
  const cartItemsCount = useSelector((s) =>
    s.cart.items.reduce((sum, it) => sum + it.quantity, 0)
  );

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const systemPrefersDark =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = saved || (systemPrefersDark ? "dark" : "light");
    applyTheme(theme);
  }, []);

  const isAdmin = user?.role === "admin";

  const navItems = useMemo(() => {
    const base = [
      { to: "/", label: "Home" },
      { to: "/menu", label: "Menu" },
      { to: "/cart", label: `Cart${cartItemsCount ? ` (${cartItemsCount})` : ""}` }
    ];
    if (token) base.push({ to: "/dashboard", label: "Dashboard" });
    if (token && isAdmin) base.push({ to: "/admin", label: "Admin" });
    return base;
  }, [token, isAdmin, cartItemsCount]);

  function onLogout() {
    dispatch(logout());
    navigate("/");
  }

  function toggleTheme() {
    const current = document.documentElement.classList.contains("dark") ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    applyTheme(next);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-neutral-950/60 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="text-lg font-semibold tracking-tight text-white"
            onClick={() => setMobileOpen(false)}
          >
            Aurora Bistro
          </Link>
        </div>

        <nav className="hidden items-center gap-5 md:flex">
          {navItems.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              className={({ isActive }) =>
                `text-sm transition ${
                  isActive ? "text-white" : "text-white/70 hover:text-white"
                }`
              }
            >
              {it.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={toggleTheme}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white/80 hover:bg-white/10"
            type="button"
          >
            Toggle Theme
          </button>

          {!token ? (
            <div className="flex gap-2">
              <Link
                to="/auth/login"
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white/80 hover:bg-white/10"
              >
                Login
              </Link>
              <Link
                to="/auth/signup"
                className="rounded-xl bg-white px-3 py-1.5 text-sm font-medium text-neutral-950 hover:bg-white/90"
              >
                Sign up
              </Link>
            </div>
          ) : (
            <button
              onClick={onLogout}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white/80 hover:bg-white/10"
              type="button"
            >
              Logout
            </button>
          )}
        </div>

        <button
          className="rounded-xl border border-white/10 bg-white/5 p-2 text-sm text-white/80 hover:bg-white/10 md:hidden"
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation"
        >
          Menu
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-neutral-950/70 backdrop-blur-md md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3">
            {navItems.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm transition ${
                    isActive ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                {it.label}
              </NavLink>
            ))}

            <button
              onClick={() => {
                toggleTheme();
                setMobileOpen(false);
              }}
              className="rounded-xl px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white"
              type="button"
            >
              Toggle Theme
            </button>

            {!token ? (
              <div className="flex gap-2 pt-2">
                <Link
                  to="/auth/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-center text-sm text-white/80 hover:bg-white/10"
                >
                  Login
                </Link>
                <Link
                  to="/auth/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-white px-3 py-2 text-center text-sm font-medium text-neutral-950 hover:bg-white/90"
                >
                  Sign up
                </Link>
              </div>
            ) : (
              <button
                onClick={() => {
                  onLogout();
                  setMobileOpen(false);
                }}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-center text-sm text-white/80 hover:bg-white/10"
                type="button"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}


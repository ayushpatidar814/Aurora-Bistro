import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api/http";
import { useDispatch } from "react-redux";
import { setCredentials } from "../../store/authSlice";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/auth/login", { email, password });
      const token = res.data?.data?.token;
      const user = res.data?.data?.user;
      dispatch(setCredentials({ token, user }));
      navigate("/dashboard");
    } catch (e) {
      setError(e?.response?.data?.error?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  const backendBase = import.meta.env.VITE_API_BASE_URL || "/api/v1";
  const googleUrl = `${backendBase}/auth/google`;

  return (
    <div className="py-10 bg-white text-black dark:bg-neutral-950 dark:text-white min-h-screen">
      <div className="mx-auto max-w-md rounded-3xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-white/5">
        <h1 className="text-2xl font-semibold text-black dark:text-white">Login</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-white/70">JWT auth + Google OAuth</p>

        <form className="mt-5 space-y-3" onSubmit={onSubmit}>
          <input
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-2 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40 dark:focus:ring-white/20"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="Email"
            required
          />
          <input
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-2 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40 dark:focus:ring-white/20"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="Password"
            required
            minLength={8}
          />

          {error ? <div className="rounded-2xl border border-red-400/30 bg-red-100 p-3 text-sm text-red-600 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-200">{error}</div> : null}

          <button
            className="w-full rounded-2xl bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-black/80 dark:bg-white dark:text-neutral-950 dark:hover:bg-white/90 disabled:opacity-50"
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <a
            href={googleUrl}
            className="block w-full rounded-2xl border border-gray-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-black hover:bg-gray-100 dark:border-white/10 dark:bg-white/5 dark:text-white/80 dark:hover:bg-white/10"
          >
            Continue with Google
          </a>

          <div className="pt-2 text-center text-sm text-gray-600 dark:text-white/60">
            New here?{" "}
            <Link to="/auth/signup" className="text-black dark:text-white hover:underline">
              Create an account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}


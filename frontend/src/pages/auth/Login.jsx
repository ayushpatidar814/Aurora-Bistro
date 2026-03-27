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
    <div className="py-10">
      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/5 p-6">
        <h1 className="text-2xl font-semibold text-white">Login</h1>
        <p className="mt-1 text-sm text-white/70">JWT auth + Google OAuth</p>

        <form className="mt-5 space-y-3" onSubmit={onSubmit}>
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="Email"
            required
          />
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="Password"
            required
            minLength={8}
          />

          {error ? <div className="rounded-2xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</div> : null}

          <button
            className="w-full rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-white/90 disabled:opacity-50"
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <a
            href={googleUrl}
            className="block w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-center text-sm font-semibold text-white/80 hover:bg-white/10"
          >
            Continue with Google
          </a>

          <div className="pt-2 text-center text-sm text-white/60">
            New here?{" "}
            <Link to="/auth/signup" className="text-white hover:underline">
              Create an account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}


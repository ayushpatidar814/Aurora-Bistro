import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api/http";
import { useDispatch } from "react-redux";
import { setCredentials } from "../../store/authSlice";

export default function Signup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/auth/register", { name, email, password });
      const token = res.data?.data?.token;
      const user = res.data?.data?.user;
      dispatch(setCredentials({ token, user }));
      navigate("/dashboard");
    } catch (e) {
      setError(e?.response?.data?.error?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="py-10">
      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/5 p-6">
        <h1 className="text-2xl font-semibold text-white">Create account</h1>
        <p className="mt-1 text-sm text-white/70">Secure bcrypt hashing + JWT sessions.</p>

        <form className="mt-5 space-y-3" onSubmit={onSubmit}>
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            required
            maxLength={80}
          />
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            type="email"
            required
          />
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            type="password"
            required
            minLength={8}
          />

          {error ? <div className="rounded-2xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</div> : null}

          <button
            className="w-full rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-white/90 disabled:opacity-50"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating..." : "Sign up"}
          </button>

          <div className="pt-2 text-center text-sm text-white/60">
            Already have an account?{" "}
            <Link to="/auth/login" className="text-white hover:underline">
              Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}


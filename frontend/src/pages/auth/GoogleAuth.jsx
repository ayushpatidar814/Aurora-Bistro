import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useSearchParams, useNavigate } from "react-router-dom";
import { api } from "../../api/http";
import { setCredentials } from "../../store/authSlice";

export default function GoogleAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function run() {
      const token = params.get("token");
      if (!token) {
        setError("Missing token from Google OAuth.");
        return;
      }

      try {
        // Store token first so axios can attach it.
        localStorage.setItem("token", token);
        dispatch(setCredentials({ token, user: null }));

        const meRes = await api.get("/users/me");
        if (!mounted) return;
        dispatch(setCredentials({ token, user: meRes.data?.data }));
        navigate("/dashboard");
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.error?.message || "Google authentication failed");
      }
    }
    run();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="py-10 bg-white text-black dark:bg-neutral-950 dark:text-white min-h-screen">
      <div className="mx-auto max-w-md rounded-3xl border border-gray-200 bg-white p-6 text-gray-700 dark:border-white/10 dark:bg-white/5 dark:text-white/80">
        {error ? (
          <div className="text-sm text-red-600 dark:text-gray-200">{error}</div>
        ) : (
          <div className="text-sm">Signing you in with Google...</div>
        )}
      </div>
    </div>
  );
}


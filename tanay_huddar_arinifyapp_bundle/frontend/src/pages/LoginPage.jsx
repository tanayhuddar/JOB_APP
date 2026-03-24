import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { login } from "../store/slices/authSlice";

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const authStatus = useSelector((s) => s.auth.status);
  const authError = useSelector((s) => s.auth.error);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [localError, setLocalError] = useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    setLocalError(null);
    try {
      await dispatch(login({ email, password })).unwrap();
      navigate("/jobs");
    } catch (err) {
      setLocalError(err || "Login failed");
    }
  }

  return (
    <main style={{ maxWidth: 520, margin: "0 auto" }}>
      <h1>Login</h1>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          type="email"
        />
        <input
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          type="password"
        />

        <button type="submit" disabled={authStatus === "loading"}>
          {authStatus === "loading" ? "Logging in..." : "Login"}
        </button>
      </form>

      {(localError || authError) && (
        <p style={{ color: "#f87171", marginTop: 12 }}>{localError || authError}</p>
      )}
    </main>
  );
}


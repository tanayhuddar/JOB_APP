import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { signup } from "../store/slices/authSlice";

export default function SignupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const authStatus = useSelector((s) => s.auth.status);
  const authError = useSelector((s) => s.auth.error);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");

  const [localError, setLocalError] = useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    setLocalError(null);
    try {
      await dispatch(signup({ name, email, password, role })).unwrap();
      navigate("/jobs");
    } catch (err) {
      setLocalError(err || "Signup failed");
    }
  }

  return (
    <main style={{ maxWidth: 520, margin: "0 auto" }}>
      <h1>Signup</h1>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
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
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="user">User</option>
          <option value="admin">Admin (Employer)</option>
        </select>

        <button type="submit" disabled={authStatus === "loading"}>
          {authStatus === "loading" ? "Signing up..." : "Signup"}
        </button>
      </form>

      {(localError || authError) && (
        <p style={{ color: "#f87171", marginTop: 12 }}>{localError || authError}</p>
      )}
    </main>
  );
}


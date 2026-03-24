import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { logout } from "../store/slices/authSlice";

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const token = useSelector((state) => state.auth.token);
  const role = useSelector((state) => state.auth.user?.role);

  function onLogout() {
    dispatch(logout());
    navigate("/login");
  }

  return (
    <header style={{ marginBottom: 16 }}>
      <nav style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <Link to="/jobs">Jobs</Link>
        <Link to="/my-applications">My Applications</Link>
        {token && role === "admin" ? <Link to="/admin">Admin</Link> : null}

        <div style={{ marginLeft: "auto", display: "flex", gap: 12, alignItems: "center" }}>
          {!token ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Signup</Link>
            </>
          ) : (
            <>
              <span style={{ fontSize: 12, opacity: 0.8 }}>Role: {role}</span>
              <button type="button" onClick={onLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}


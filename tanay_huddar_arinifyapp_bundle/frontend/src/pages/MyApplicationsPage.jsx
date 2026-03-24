import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { fetchApplications, updateApplicationStatus } from "../store/slices/applicationsSlice";
import StatusBadge from "../ui/StatusBadge";

export default function MyApplicationsPage() {
  const dispatch = useDispatch();
  const role = useSelector((s) => s.auth.user?.role);

  const items = useSelector((s) => s.applications.items);
  const status = useSelector((s) => s.applications.status);
  const error = useSelector((s) => s.applications.error);

  const [localError, setLocalError] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    dispatch(fetchApplications());
  }, [dispatch]);

  async function onChangeStatus(appId, nextStatus) {
    setLocalError(null);
    try {
      await dispatch(updateApplicationStatus({ id: appId, status: nextStatus })).unwrap();
    } catch (e) {
      setLocalError(e || "Failed to update status");
    }
  }

  const filteredItems =
    statusFilter === "All" ? items : items.filter((a) => (a.status || "Under Review") === statusFilter);

  return (
    <main>
      <h1>{role === "admin" ? "All Applications" : "My Applications"}</h1>

      {status === "loading" ? <p>Loading...</p> : null}
      {error ? <p style={{ color: "#f87171" }}>{error}</p> : null}
      {localError ? <p style={{ color: "#f87171" }}>{String(localError)}</p> : null}
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 10 }}>
        <label style={{ fontSize: 13, opacity: 0.85 }}>Filter status:</label>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option>All</option>
          <option>Under Review</option>
          <option>Shortlisted</option>
          <option>Accepted</option>
          <option>Rejected</option>
        </select>
      </div>

      <div style={{ display: "grid", gap: 14, marginTop: 16 }}>
        {filteredItems.map((app) => (
          <article
            key={app._id}
            style={{
              border: "1px solid #334155",
              background: "#0f172a",
              borderRadius: 10,
              padding: 14,
            }}
          >
            <h2 style={{ margin: 0 }}>
              <Link to={`/jobs/${app.jobId?._id}`}>{app.jobId?.title}</Link>
            </h2>
            <p style={{ margin: "4px 0", opacity: 0.9 }}>
              <strong>{app.jobId?.company}</strong>
            </p>
            <p style={{ margin: "10px 0 0" }}>{app.jobId?.description}</p>

            <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 12, flexWrap: "wrap" }}>
              <StatusBadge status={app.status} />
              {app.resumePath ? (
                <a href={app.resumePath} target="_blank" rel="noreferrer">
                  View Resume
                </a>
              ) : (
                <span style={{ opacity: 0.8, fontSize: 13 }}>No resume</span>
              )}
            </div>

            {role === "admin" ? (
              <>
                <p style={{ margin: "10px 0 0", opacity: 0.85 }}>
                  Applicant: {app.userId?.name} ({app.userId?.email})
                </p>
                <div style={{ marginTop: 10, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <label style={{ fontSize: 13, opacity: 0.9 }}>Update status:</label>
                  <select value={app.status || "Under Review"} onChange={(e) => onChangeStatus(app._id, e.target.value)}>
                    <option>Under Review</option>
                    <option>Shortlisted</option>
                    <option>Rejected</option>
                    <option>Accepted</option>
                  </select>
                </div>
              </>
            ) : null}
          </article>
        ))}
      </div>
      {filteredItems.length === 0 && status !== "loading" ? (
        <p style={{ opacity: 0.8, marginTop: 12 }}>No applications found for selected status.</p>
      ) : null}
    </main>
  );
}


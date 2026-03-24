import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { fetchJobs } from "../store/slices/jobsSlice";

export default function JobsPage() {
  const dispatch = useDispatch();

  const jobs = useSelector((s) => s.jobs.items);
  const jobsStatus = useSelector((s) => s.jobs.status);
  const jobsError = useSelector((s) => s.jobs.error);

  const [search, setSearch] = useState({ location: "", skills: "", experience: "" });
  const [active, setActive] = useState({ location: "", skills: "", experience: "" });

  useEffect(() => {
    dispatch(fetchJobs());
  }, [dispatch]);

  const filtered = jobs.filter((job) => {
    const locOk = !active.location || String(job.location || "").toLowerCase().includes(active.location.toLowerCase());
    const expOk = !active.experience || String(job.experience || "").toLowerCase().includes(active.experience.toLowerCase());
    const skillsNeedle = active.skills.trim().toLowerCase();
    const skillsHay = Array.isArray(job.skills) ? job.skills.join(" ").toLowerCase() : String(job.skills || "").toLowerCase();
    const skillsOk = !skillsNeedle || skillsHay.includes(skillsNeedle);
    return locOk && expOk && skillsOk;
  });

  const openNow = filtered.filter((j) => !j.deadline || new Date(j.deadline) >= new Date()).length;
  const totalApplicants = filtered.reduce((sum, j) => sum + Number(j.applicantsCount || 0), 0);

  return (
    <main>
      <h1>Jobs</h1>

      <section
        style={{
          border: "1px solid #334155",
          background: "#0f172a",
          borderRadius: 12,
          padding: 14,
          marginTop: 12,
        }}
      >
        <h2 style={{ marginTop: 0, marginBottom: 10, fontSize: 16 }}>Filter + Search</h2>
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
          <input
            placeholder="Location (e.g. Bengaluru)"
            value={search.location}
            onChange={(e) => setSearch((p) => ({ ...p, location: e.target.value }))}
          />
          <input
            placeholder="Skills (e.g. React)"
            value={search.skills}
            onChange={(e) => setSearch((p) => ({ ...p, skills: e.target.value }))}
          />
          <input
            placeholder="Experience (e.g. 0-2)"
            value={search.experience}
            onChange={(e) => setSearch((p) => ({ ...p, experience: e.target.value }))}
          />
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 10, flexWrap: "wrap" }}>
          <button type="button" onClick={() => setActive(search)}>
            Search
          </button>
          <button
            type="button"
            onClick={() => {
              const empty = { location: "", skills: "", experience: "" };
              setSearch(empty);
              setActive(empty);
            }}
          >
            Reset
          </button>
          <span style={{ marginLeft: "auto", opacity: 0.8, fontSize: 13 }}>
            Showing {filtered.length} / {jobs.length}
          </span>
        </div>
      </section>

      {jobsStatus === "loading" ? <p>Loading...</p> : null}
      {jobsError ? <p style={{ color: "#f87171" }}>{jobsError}</p> : null}
      {!jobsError && jobsStatus !== "loading" ? (
        <div style={{ display: "flex", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
          <span style={{ border: "1px solid #334155", borderRadius: 8, padding: "6px 10px", fontSize: 13 }}>
            Total Jobs: {filtered.length}
          </span>
          <span style={{ border: "1px solid #334155", borderRadius: 8, padding: "6px 10px", fontSize: 13 }}>
            Open Jobs: {openNow}
          </span>
          <span style={{ border: "1px solid #334155", borderRadius: 8, padding: "6px 10px", fontSize: 13 }}>
            Total Applicants: {totalApplicants}
          </span>
        </div>
      ) : null}

      <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
        {filtered.map((job) => (
          <section
            key={job._id}
            style={{
              border: "1px solid #334155",
              background: "#0f172a",
              borderRadius: 10,
              padding: 14,
            }}
          >
            <h2 style={{ margin: 0 }}>
              <Link to={`/jobs/${job._id}`}>{job.title}</Link>
            </h2>
            <p style={{ margin: "4px 0", opacity: 0.9 }}>
              <strong>{job.company}</strong>
              {"  "}•{"  "}
              {job.location || "—"}
            </p>
            <p style={{ margin: "10px 0 0" }}>{job.description}</p>

            <div style={{ display: "flex", gap: 12, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 13, opacity: 0.85 }}>
                Applicants: {job.applicantsCount ?? 0}
              </span>
              <span style={{ fontSize: 13, opacity: 0.85 }}>
                Experience: {job.experience || "—"}
              </span>
              <span style={{ fontSize: 13, opacity: 0.85 }}>
                Deadline: {job.deadline ? new Date(job.deadline).toLocaleDateString() : "—"}
              </span>
              <span style={{ marginLeft: "auto" }}>
                <Link to={`/jobs/${job._id}`}>
                  <button type="button">View</button>
                </Link>
              </span>
            </div>
          </section>
        ))}
      </div>
      {filtered.length === 0 && jobsStatus !== "loading" ? (
        <p style={{ marginTop: 12, opacity: 0.8 }}>
          No jobs match your filters. Try clearing filters or create a new job from Admin.
        </p>
      ) : null}
    </main>
  );
}


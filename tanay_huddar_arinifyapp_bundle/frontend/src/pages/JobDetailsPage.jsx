import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { fetchJobs } from "../store/slices/jobsSlice";
import ApplyModal from "../ui/ApplyModal";

export default function JobDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const jobs = useSelector((s) => s.jobs.items);
  const jobsStatus = useSelector((s) => s.jobs.status);

  const [applyOpen, setApplyOpen] = useState(false);

  useEffect(() => {
    if (jobsStatus === "idle") dispatch(fetchJobs());
  }, [dispatch, jobsStatus]);

  const job = useMemo(() => jobs.find((j) => String(j._id) === String(id)), [jobs, id]);

  if (jobsStatus === "loading" && !job) return <main>Loading...</main>;
  if (!job)
    return (
      <main>
        <p>Job not found.</p>
        <Link to="/jobs">Back to jobs</Link>
      </main>
    );

  return (
    <main style={{ display: "grid", gap: 12 }}>
      <Link to="/jobs">← Back</Link>

      <section style={{ border: "1px solid #334155", background: "#0f172a", borderRadius: 12, padding: 16 }}>
        <h1 style={{ margin: 0 }}>{job.title}</h1>
        <p style={{ margin: "6px 0", opacity: 0.9 }}>
          <strong>{job.company}</strong> • {job.location || "—"}
        </p>

        <p style={{ marginTop: 12 }}>{job.description}</p>

        <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
          <div>
            <strong>Eligibility / Skills required:</strong>{" "}
            {Array.isArray(job.skills) && job.skills.length ? job.skills.join(", ") : "—"}
          </div>
          <div>
            <strong>Experience required:</strong> {job.experience || "—"}
          </div>
          <div>
            <strong>Deadline:</strong>{" "}
            {job.deadline ? new Date(job.deadline).toLocaleDateString() : "—"}
          </div>
          <div>
            <strong>Number of applicants:</strong> {job.applicantsCount ?? 0}
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <button type="button" onClick={() => setApplyOpen(true)}>
            Apply
          </button>
        </div>
      </section>

      {applyOpen ? <ApplyModal jobId={job._id} onClose={() => setApplyOpen(false)} /> : null}
    </main>
  );
}


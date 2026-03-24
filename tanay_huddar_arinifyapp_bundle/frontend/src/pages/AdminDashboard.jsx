import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { createJob, deleteJob, fetchJobs, updateJob } from "../store/slices/jobsSlice";

export default function AdminDashboard() {
  const dispatch = useDispatch();

  const jobs = useSelector((s) => s.jobs.items);
  const jobsStatus = useSelector((s) => s.jobs.status);
  const jobsError = useSelector((s) => s.jobs.error);

  const [newJob, setNewJob] = useState({
    title: "",
    description: "",
    company: "",
    location: "",
    skills: "",
    experience: "",
    deadline: "",
  });
  const [editsById, setEditsById] = useState({});

  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    dispatch(fetchJobs());
  }, [dispatch]);

  async function onCreate(e) {
    e.preventDefault();
    setLocalError(null);
    try {
      await dispatch(createJob(newJob)).unwrap();
      setNewJob({
        title: "",
        description: "",
        company: "",
        location: "",
        skills: "",
        experience: "",
        deadline: "",
      });
      dispatch(fetchJobs());
    } catch (err) {
      setLocalError(err || "Failed to create job");
    }
  }

  async function onUpdate(job) {
    setLocalError(null);
    try {
      const edits = editsById[job._id] || {};
      const payload = {
        title: edits.title ?? job.title,
        description: edits.description ?? job.description,
        company: edits.company ?? job.company,
        location: edits.location ?? job.location,
        skills: edits.skills ?? (Array.isArray(job.skills) ? job.skills.join(", ") : job.skills),
        experience: edits.experience ?? job.experience,
        deadline: edits.deadline ?? (job.deadline ? String(job.deadline).slice(0, 10) : ""),
      };
      await dispatch(updateJob({ id: job._id, payload })).unwrap();
      dispatch(fetchJobs());
    } catch (err) {
      setLocalError(err || "Failed to update job");
    }
  }

  async function onDelete(jobId) {
    setLocalError(null);
    try {
      await dispatch(deleteJob(jobId)).unwrap();
      dispatch(fetchJobs());
    } catch (err) {
      setLocalError(err || "Failed to delete job");
    }
  }

  return (
    <main>
      <h1>Admin Dashboard</h1>

      <section style={{ marginTop: 16, padding: 14, border: "1px solid #334155", borderRadius: 10 }}>
        <h2 style={{ marginTop: 0 }}>Create Job</h2>

        <form onSubmit={onCreate} style={{ display: "grid", gap: 12 }}>
          <input
            placeholder="Title"
            value={newJob.title}
            onChange={(e) => setNewJob((p) => ({ ...p, title: e.target.value }))}
            required
          />
          <input
            placeholder="Company"
            value={newJob.company}
            onChange={(e) => setNewJob((p) => ({ ...p, company: e.target.value }))}
            required
          />
          <textarea
            placeholder="Description"
            value={newJob.description}
            onChange={(e) => setNewJob((p) => ({ ...p, description: e.target.value }))}
            rows={4}
            required
          />
          <input
            placeholder="Location (optional)"
            value={newJob.location}
            onChange={(e) => setNewJob((p) => ({ ...p, location: e.target.value }))}
          />
          <input
            placeholder="Skills (comma separated, optional)"
            value={newJob.skills}
            onChange={(e) => setNewJob((p) => ({ ...p, skills: e.target.value }))}
          />
          <input
            placeholder="Experience (e.g. 0-2 years, optional)"
            value={newJob.experience}
            onChange={(e) => setNewJob((p) => ({ ...p, experience: e.target.value }))}
          />
          <input
            type="date"
            value={newJob.deadline}
            onChange={(e) => setNewJob((p) => ({ ...p, deadline: e.target.value }))}
          />
          <button type="submit">Create</button>
        </form>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Jobs</h2>
        {jobsStatus === "loading" ? <p>Loading...</p> : null}
        {jobsError ? <p style={{ color: "#f87171" }}>{jobsError}</p> : null}

        <div style={{ display: "grid", gap: 14, marginTop: 12 }}>
          {jobs.map((job) => {
            const edits = editsById[job._id] || {};
            return (
              <article
                key={job._id}
                style={{ border: "1px solid #334155", background: "#0f172a", borderRadius: 10, padding: 14 }}
              >
                <div style={{ display: "grid", gap: 10 }}>
                  <input
                    value={edits.title ?? job.title}
                    onChange={(e) =>
                      setEditsById((p) => ({ ...p, [job._id]: { ...(p[job._id] || {}), title: e.target.value } }))
                    }
                    placeholder="Title"
                  />
                  <input
                    value={edits.company ?? job.company}
                    onChange={(e) =>
                      setEditsById((p) => ({
                        ...p,
                        [job._id]: { ...(p[job._id] || {}), company: e.target.value },
                      }))
                    }
                    placeholder="Company"
                  />
                  <textarea
                    value={edits.description ?? job.description}
                    onChange={(e) =>
                      setEditsById((p) => ({
                        ...p,
                        [job._id]: { ...(p[job._id] || {}), description: e.target.value },
                      }))
                    }
                    rows={3}
                    placeholder="Description"
                  />
                  <input
                    value={edits.location ?? job.location ?? ""}
                    onChange={(e) =>
                      setEditsById((p) => ({
                        ...p,
                        [job._id]: { ...(p[job._id] || {}), location: e.target.value },
                      }))
                    }
                    placeholder="Location"
                  />
                  <input
                    value={
                      edits.skills ??
                      (Array.isArray(job.skills) ? job.skills.join(", ") : job.skills ?? "")
                    }
                    onChange={(e) =>
                      setEditsById((p) => ({
                        ...p,
                        [job._id]: { ...(p[job._id] || {}), skills: e.target.value },
                      }))
                    }
                    placeholder="Skills (comma separated)"
                  />
                  <input
                    value={edits.experience ?? job.experience ?? ""}
                    onChange={(e) =>
                      setEditsById((p) => ({
                        ...p,
                        [job._id]: { ...(p[job._id] || {}), experience: e.target.value },
                      }))
                    }
                    placeholder="Experience"
                  />
                  <input
                    type="date"
                    value={
                      edits.deadline ??
                      (job.deadline ? String(job.deadline).slice(0, 10) : "")
                    }
                    onChange={(e) =>
                      setEditsById((p) => ({
                        ...p,
                        [job._id]: { ...(p[job._id] || {}), deadline: e.target.value },
                      }))
                    }
                  />
                </div>

                <div style={{ display: "flex", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
                  <button type="button" onClick={() => onUpdate(job)}>
                    Update
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(job._id)}
                    style={{ background: "#7f1d1d", borderColor: "#991b1b" }}
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {localError ? <p style={{ color: "#f87171", marginTop: 16 }}>{localError}</p> : null}
    </main>
  );
}


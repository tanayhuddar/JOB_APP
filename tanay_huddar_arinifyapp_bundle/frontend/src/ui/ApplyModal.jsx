import { useState } from "react";
import { useDispatch } from "react-redux";

import { applyToJob, fetchJobs } from "../store/slices/jobsSlice";

export default function ApplyModal({ jobId, onClose }) {
  const dispatch = useDispatch();
  const [resume, setResume] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    if (resume && resume.type !== "application/pdf") {
      setError("Resume must be a PDF file.");
      return;
    }
    if (resume && resume.size > 5 * 1024 * 1024) {
      setError("Resume size should be <= 5MB.");
      return;
    }
    setSubmitting(true);
    try {
      await dispatch(applyToJob({ id: jobId, resumeFile: resume, coverLetter })).unwrap();
      await dispatch(fetchJobs());
      onClose();
    } catch (err) {
      setError(err || "Failed to apply");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        display: "grid",
        placeItems: "center",
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "min(620px, 100%)",
          background: "#0b1220",
          border: "1px solid #334155",
          borderRadius: 12,
          padding: 16,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ marginTop: 0 }}>Apply</h2>

        <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "grid", gap: 8 }}>
            <label style={{ fontSize: 13, opacity: 0.9 }}>
              Resume (PDF)
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setResume(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <textarea
            rows={5}
            placeholder="Cover letter (optional)"
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
          />

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button type="button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>

        {error ? <p style={{ color: "#f87171", marginTop: 12 }}>{String(error)}</p> : null}
      </div>
    </div>
  );
}


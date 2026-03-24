const colors = {
  "Under Review": { bg: "#a16207", fg: "#fff7ed" }, // yellow
  Shortlisted: { bg: "#1d4ed8", fg: "#eff6ff" }, // blue
  Accepted: { bg: "#15803d", fg: "#f0fdf4" }, // green
  Rejected: { bg: "#b91c1c", fg: "#fef2f2" }, // red
};

export default function StatusBadge({ status }) {
  const s = status || "Under Review";
  const c = colors[s] || colors["Under Review"];
  return (
    <span
      style={{
        background: c.bg,
        color: c.fg,
        padding: "4px 8px",
        borderRadius: 999,
        fontSize: 12,
        display: "inline-block",
      }}
    >
      {s}
    </span>
  );
}


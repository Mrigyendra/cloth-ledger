export default function StatCard({ label, value, accent = "ink", size = "md" }) {
  const accentClass =
    {
      teal: "text-teal-dark",
      mustard: "text-mustard-dark",
      rust: "text-rust",
      ink: "text-ink",
    }[accent] || "text-ink";

  return (
    <div className="bg-white/60 border border-line rounded-lg px-4 py-3">
      <p className="text-[11px] uppercase tracking-wide text-ink/50 mb-1">
        {label}
      </p>
      <p
        className={`tabular font-semibold ${accentClass} ${
          size === "lg" ? "text-2xl" : "text-lg"
        }`}
      >
        Rs {Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}

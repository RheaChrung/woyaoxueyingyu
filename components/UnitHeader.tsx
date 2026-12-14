export function UnitHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div
      className="mx-auto my-6 max-w-xs px-4 py-3 text-center"
      style={{
        background: "var(--brand-green)",
        color: "#fff",
        border: "var(--stroke-thick)",
        borderRadius: "16px 11px 19px 12px",
        boxShadow: "3px 4px 0 var(--ink)",
        transform: "rotate(-1.5deg)",
      }}
    >
      <p className="text-sm font-black">{title}</p>
      <p className="text-xs font-semibold opacity-90">{subtitle}</p>
    </div>
  );
}

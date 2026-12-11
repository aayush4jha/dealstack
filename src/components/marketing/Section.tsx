import type { ReactNode } from "react";

export function Section({
  eyebrow,
  title,
  lede,
  children,
  bg,
  align = "center",
}: {
  eyebrow?: string;
  title?: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
  bg?: "subtle" | "muted" | "transparent";
  align?: "center" | "left";
}) {
  const style = bg === "subtle"
    ? { background: "var(--c-bg-subtle)" }
    : bg === "muted"
    ? { background: "var(--c-bg-muted)" }
    : undefined;
  return (
    <section style={style}>
      <div className="container">
        {(eyebrow || title || lede) && (
          <div className={align === "center" ? "text-center max-w-wide mx-auto" : "max-w-wide"} style={{ marginBottom: 48 }}>
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            {title && <h2 className="display">{title}</h2>}
            {lede && <p className="text-muted" style={{ fontSize: 18, marginTop: 16 }}>{lede}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

export function FeatureCard({
  icon,
  title,
  body,
}: {
  icon?: ReactNode;
  title: string;
  body: ReactNode;
}) {
  return (
    <div className="card card-hover">
      {icon && <div style={{ marginBottom: 16, color: "var(--c-accent)" }}>{icon}</div>}
      <h3 style={{ fontSize: 18, marginBottom: 8 }}>{title}</h3>
      <p className="text-muted" style={{ fontSize: 14, margin: 0 }}>{body}</p>
    </div>
  );
}

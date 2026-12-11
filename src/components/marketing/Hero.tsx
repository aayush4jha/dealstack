import Link from "next/link";

export default function Hero({
  eyebrow,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  footnote,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle: React.ReactNode;
  primaryCta?: { href: string; label: string };
  secondaryCta?: { href: string; label: string };
  footnote?: React.ReactNode;
}) {
  return (
    <section style={{ paddingTop: 96, paddingBottom: 72 }}>
      <div className="container text-center">
        {eyebrow && (
          <span className="pill" style={{ marginBottom: 20 }}>
            {eyebrow}
          </span>
        )}
        <h1
          className="display"
          style={{ fontSize: "clamp(40px, 7vw, 76px)", marginBottom: 20 }}
        >
          {title}
        </h1>
        <p
          className="text-muted max-w-wide mx-auto"
          style={{ fontSize: 20, lineHeight: 1.45 }}
        >
          {subtitle}
        </p>
        {(primaryCta || secondaryCta) && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 12,
              marginTop: 36,
              flexWrap: "wrap",
            }}
          >
            {primaryCta && (
              <Link href={primaryCta.href} className="btn btn-primary btn-lg">
                {primaryCta.label}
              </Link>
            )}
            {secondaryCta && (
              <Link
                href={secondaryCta.href}
                className="btn btn-secondary btn-lg"
              >
                {secondaryCta.label}
              </Link>
            )}
          </div>
        )}
        {footnote && (
          <p
            className="text-subtle"
            style={{ fontSize: 13, marginTop: 20, marginBottom: 0 }}
          >
            {footnote}
          </p>
        )}
      </div>
    </section>
  );
}

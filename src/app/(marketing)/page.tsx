import Link from "next/link";
import { brand } from "@/lib/brand";

export default function Home() {
  return (
    <section>
      <div className="container text-center" style={{ paddingTop: 64, paddingBottom: 64 }}>
        <span className="pill">Phase 3 placeholder</span>
        <h1 className="display" style={{ marginTop: 20, marginBottom: 16 }}>
          {brand.tagline}
        </h1>
        <p className="max-w-prose mx-auto text-muted" style={{ fontSize: 18 }}>
          {brand.valueProp} The marketing site ships in Phase 4.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 28 }}>
          <Link href="/demo" className="btn btn-primary btn-lg">Book a demo</Link>
          <Link href="/pricing" className="btn btn-secondary btn-lg">See pricing</Link>
        </div>
      </div>
    </section>
  );
}

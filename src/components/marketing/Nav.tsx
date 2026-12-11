import Link from "next/link";
import { brand } from "@/lib/brand";

export default function Nav() {
  return (
    <header className="nav">
      <div className="container nav-inner">
        <div className="nav-left">
          <Link href="/" className="nav-brand">{brand.name}</Link>
          <nav className="nav-links" aria-label="Primary">
            <Link href="/product">Product</Link>
            <Link href="/features">Features</Link>
            <Link href="/solutions">Solutions</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/resources">Resources</Link>
          </nav>
        </div>
        <div className="nav-right nav-right-cta">
          <Link href="/login" className="btn btn-ghost">Sign in</Link>
          <Link href="/demo" className="btn btn-secondary">Book a demo</Link>
          <Link href="/signup" className="btn btn-primary">Start free trial</Link>
        </div>
      </div>
      <style>{`
        .nav-links { display: flex; gap: 20px; align-items: center; }
        @media (max-width: 840px) {
          .nav-links { display: none; }
          .nav-right-cta > a:not(.btn-primary) { display: none; }
        }
      `}</style>
    </header>
  );
}

import Link from "next/link";
import { brand } from "@/lib/brand";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="nav-brand" style={{ fontSize: 24 }}>{brand.name}</Link>
            <p style={{ marginTop: 12, maxWidth: 320 }}>{brand.valueProp}</p>
          </div>
          <div>
            <h5>Product</h5>
            <ul>
              <li><Link href="/product">Overview</Link></li>
              <li><Link href="/features">Features</Link></li>
              <li><Link href="/solutions">Solutions</Link></li>
              <li><Link href="/pricing">Pricing</Link></li>
              <li><Link href="/demo">Book a demo</Link></li>
            </ul>
          </div>
          <div>
            <h5>Company</h5>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/resources">Blog</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
            </ul>
          </div>
          <div>
            <h5>Legal</h5>
            <ul>
              <li><Link href="/privacy">Privacy</Link></li>
              <li><Link href="/terms">Terms</Link></li>
              <li><Link href="/security">Security</Link></li>
              <li><Link href="/dpa">DPA</Link></li>
            </ul>
          </div>
          <div>
            <h5>Contact</h5>
            <ul>
              <li><a href={`mailto:${brand.salesEmail}`}>{brand.salesEmail}</a></li>
              <li><a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a></li>
              <li><a href={brand.socials.twitter}>Twitter</a></li>
              <li><a href={brand.socials.linkedin}>LinkedIn</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {year} {brand.legalName}. All rights reserved.</span>
          <span>Made for funds that invest in India and beyond.</span>
        </div>
      </div>
    </footer>
  );
}

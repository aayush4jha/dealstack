import Link from "next/link";
import { requirePlatformAdmin } from "@/lib/platform-admin";
import { brand } from "@/lib/brand";
import "./admin.css";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin",              label: "Overview" },
  { href: "/admin/organizations",label: "Organizations" },
  { href: "/admin/users",        label: "Users" },
  { href: "/admin/subscriptions",label: "Subscriptions" },
  { href: "/admin/revenue",      label: "Revenue" },
  { href: "/admin/demos",        label: "Demos" },
  { href: "/admin/support",      label: "Support" },
  { href: "/admin/plans",        label: "Plans" },
  { href: "/admin/audit",        label: "Audit log" },
  { href: "/admin/settings",     label: "Platform settings" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requirePlatformAdmin();
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/" className="nav-brand" style={{ fontSize: 20, display: "block", marginBottom: 24 }}>{brand.name}</Link>
        <div className="pill" style={{ marginBottom: 20 }}>Platform admin</div>
        <nav aria-label="Admin">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}>{n.label}</Link>
          ))}
        </nav>
        <div style={{ marginTop: "auto", paddingTop: 20, borderTop: "1px solid var(--c-border)" }}>
          <div className="text-subtle" style={{ fontSize: 12 }}>{admin.email}</div>
          <div className="text-subtle" style={{ fontSize: 11, marginTop: 2 }}>scope: {admin.scope}</div>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}

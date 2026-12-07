"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/setup", label: "Setup" },
  { href: "/scrape", label: "Scrape" },
  { href: "/rank", label: "Rank" },
  { href: "/apply", label: "Apply" },
  { href: "/tracker", label: "Tracker" },
  { href: "/report", label: "Report" },
  { href: "/settings", label: "Settings" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const hideNav = pathname === "/login";

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="shell">
      {!hideNav && (
        <header className="nav">
          <Link href="/" className="brand">
            AI Job Search <span>· web</span>
          </Link>
          <nav className="nav-links">
            {links.map((l) => (
              <Link key={l.href} href={l.href} style={{ fontWeight: pathname === l.href ? 700 : 400 }}>
                {l.label}
              </Link>
            ))}
            <button className="btn secondary" type="button" onClick={logout} style={{ padding: "0.35rem 0.8rem" }}>
              Log out
            </button>
          </nav>
        </header>
      )}
      {children}
    </div>
  );
}

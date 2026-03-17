"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/home", label: "Home", icon: "⌂" },
  { href: "/scan", label: "Scan", icon: "◉" },
  { href: "/therapy", label: "Therapy", icon: "◌", center: true },
  { href: "/passport", label: "Passport", icon: "✓" },
  { href: "/profile", label: "Profile", icon: "◔" }
];

export function MainNavigation() {
  const pathname = usePathname();

  if (["/splash", "/onboarding", "/login"].includes(pathname)) {
    return null;
  }

  return (
    <nav className="bottom-nav">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            href={item.href}
            key={item.href}
            className={item.center ? "nav-item center" : `nav-item ${active ? "active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <span className={item.center ? "nav-icon-center" : "nav-icon"}>{item.icon}</span>
            <small>{item.label}</small>
          </Link>
        );
      })}
    </nav>
  );
}

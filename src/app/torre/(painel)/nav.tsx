"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardCheck, LayoutDashboard, Menu } from "lucide-react";

export default function TorreNav() {
  const path = usePathname();
  const links = [
    { href: "/torre", label: "Visão Geral", icon: LayoutDashboard, active: path === "/torre" },
    { href: "/torre/auditoria", label: "Auditoria", icon: ClipboardCheck, active: path.startsWith("/torre/auditoria") },
  ];

  function items() {
    return links.map(({ href, label, icon: Icon, active }) => (
      <Link key={href} href={href} aria-current={active ? "page" : undefined}
        onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
        className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#0B5FFF] ${active ? "bg-[#EAF1FF] text-[#002198]" : "text-slate-700 hover:bg-[#F8FBFF]"}`}>
        <Icon size={18} aria-hidden="true" />{label}
      </Link>
    ));
  }

  return (
    <aside className="border-b border-[#DFE7F7] bg-white md:border-r md:border-b-0">
      <nav aria-label="Menu da Torre" className="hidden space-y-1 p-4 md:block">{items()}</nav>
      <details className="p-3 md:hidden">
        <summary className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#002198] focus-visible:outline-2"><Menu size={18} aria-hidden="true" /> Menu</summary>
        <nav aria-label="Menu da Torre" className="mt-2 space-y-1">{items()}</nav>
      </details>
    </aside>
  );
}

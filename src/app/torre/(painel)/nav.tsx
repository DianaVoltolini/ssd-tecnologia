"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardCheck, LayoutDashboard, Menu, Users } from "lucide-react";

export default function TorreNav() {
  const path = usePathname();
  const links = [
    { href: "/torre", label: "Visão Geral", icon: LayoutDashboard, active: path === "/torre" },
    { href: "/torre/clientes", label: "Clientes", icon: Users, active: path.startsWith("/torre/clientes") },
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
    <aside className="sticky top-[var(--torre-topo)] z-20 self-start border-b border-[#DFE7F7] bg-white md:static md:z-auto md:self-stretch md:border-r md:border-b-0">
      <nav aria-label="Menu da Torre" className="hidden space-y-1 p-4 md:sticky md:top-[var(--torre-topo)] md:block md:max-h-[calc(100dvh-var(--torre-topo))] md:overflow-y-auto">{items()}</nav>
      <details className="p-3 md:hidden">
        <summary className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#002198] focus-visible:outline-2"><Menu size={18} aria-hidden="true" /> Menu</summary>
        <nav aria-label="Menu da Torre" className="mt-2 max-h-[max(3rem,calc(100dvh-var(--torre-topo)-4.5rem))] space-y-1 overflow-y-auto">{items()}</nav>
      </details>
    </aside>
  );
}

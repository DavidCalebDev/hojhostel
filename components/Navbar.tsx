"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X, User, Calendar, RefreshCw } from "lucide-react";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [showAuth, setShowAuth] = useState(true);
  const { data: session } = useSession();
  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.logo_url) setLogoUrl(data.logo_url);
        if (data.enable_user_auth === "false") setShowAuth(false);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // On `/` the hero includes the integrated frosted-glass pill nav from the redesign.
  // On `/admin` the admin shell renders its own sidebar.
  if (pathname === "/" || pathname?.startsWith("/admin")) return null;

  const navItems = [
    { label: "Home", href: "/", active: pathname === "/" },
    { label: "Availability", href: "/availability", active: pathname === "/availability" },
    { label: "Rooms & Pricing", href: "/pricing", active: pathname === "/pricing" },
    { label: "Locations", href: "/locations", active: pathname === "/locations" },
    { label: "Book", href: "/book", active: pathname === "/book" },
  ];

  const authHref =
    session?.user?.role === "ADMIN" || session?.user?.role === "SUPER_ADMIN"
      ? "/admin"
      : "/dashboard";
  const authLabel =
    session?.user?.role === "ADMIN" || session?.user?.role === "SUPER_ADMIN"
      ? "Admin Console"
      : "My Dashboard";

  return (
    <header className="sticky top-0 z-40 px-3 pt-3">
      <div className="max-w-[1240px] mx-auto rounded-full bg-[#1A0E06]/90 backdrop-blur-xl text-[#F7F3EE] border border-white/15 px-3 py-2 pl-4 flex items-center justify-between gap-3 shadow-lg">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="HOJ Hostel home">
          {logoUrl ? (
            <div className="w-8 h-8 rounded-full bg-white p-0.5 flex items-center justify-center overflow-hidden shrink-0">
              <img src={logoUrl} alt="HOJ Hostel Logo" className="w-full h-full object-contain" />
            </div>
          ) : (
            <svg viewBox="0 0 32 32" aria-hidden="true" className="w-7 h-7 shrink-0">
              <circle cx="16" cy="16" r="15" fill="#F5B83D" />
              <path d="M8 23v-8l8-6 8 6v8h-5v-5h-6v5z" fill="#7A2408" />
            </svg>
          )}
          <span className="font-semibold tracking-tight text-sm sm:text-base whitespace-nowrap">
            HOJ Hostel
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`px-3.5 py-2 rounded-full text-sm transition-colors whitespace-nowrap ${
                item.active
                  ? "bg-white/20 text-white font-semibold"
                  : "text-[#F7F3EE]/85 hover:bg-white/15 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {session ? (
            <Link
              href={authHref}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm border border-white/20 hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              <User size={14} />
              {authLabel}
            </Link>
          ) : showAuth ? (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm border border-white/20 hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              <User size={14} />
              Login
            </Link>
          ) : null}

          <Link
            href="/book?mode=renew"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium border border-white/20 hover:bg-white/15 transition-colors whitespace-nowrap"
          >
            <RefreshCw size={14} />
            Extend Stay
          </Link>

          <Link
            href="/book"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-[#F5B83D] hover:bg-[#ffe08a] text-[#1A0E06] transition-colors whitespace-nowrap"
          >
            <Calendar size={14} />
            Book a room
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            href="/book"
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F5B83D] text-[#1A0E06]"
          >
            Book a room
          </Link>
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            aria-expanded={isOpen}
            aria-label="Toggle navigation menu"
            className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white/10"
          >
            {isOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isOpen && (
        <div className="lg:hidden max-w-[1240px] mx-auto mt-2 rounded-3xl bg-[#1A0E06]/95 backdrop-blur-xl text-[#F7F3EE] border border-white/15 p-4 shadow-2xl">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2.5 rounded-2xl text-sm ${
                  item.active ? "bg-white/15 font-semibold" : "hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/book?mode=renew"
              className="px-4 py-2.5 rounded-2xl text-sm hover:bg-white/10"
            >
              Extend / Renew Stay
            </Link>
            {session ? (
              <Link
                href={authHref}
                className="px-4 py-2.5 rounded-2xl text-sm text-[#F5B83D] font-medium hover:bg-white/10"
              >
                {authLabel}
              </Link>
            ) : showAuth ? (
              <Link
                href="/login"
                className="px-4 py-2.5 rounded-2xl text-sm text-[#F5B83D] font-medium hover:bg-white/10"
              >
                Resident Login
              </Link>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}

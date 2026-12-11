"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Zap,
  Sun,
  BatteryCharging,
  Wifi,
  Droplets,
  Home as HomeIcon,
  Sparkles,
  Shirt,
  Menu,
  X,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import FAQSection from "@/components/FAQSection";
import ContactForm from "@/components/ContactForm";

export interface HomeListing {
  id: string;
  title: string;
  price: number;
  capacity: number;
  occupied: number;
  status: string;
  amenities: string[];
  images?: string[];
  isFeatured?: boolean;
  house?: {
    id?: string;
    name: string;
    location?: string;
  } | null;
}

export interface HomeHouse {
  id?: string;
  name: string;
  location: string;
  description?: string | null;
}

export interface HomeTestimonial {
  id?: string;
  content: string;
  authorName: string;
  role?: string | null;
  rating: number;
}

export interface HomeGalleryImage {
  id: string;
  url: string;
  caption?: string | null;
  house?: { name: string } | null;
}

interface HomeClientProps {
  listings: HomeListing[];
  houses: HomeHouse[];
  testimonials: HomeTestimonial[];
  galleryImages: HomeGalleryImage[];
  whatsapp: string;
  whatsappLink: string;
  contactEmail: string;
  heroImageUrl: string;
  logoUrl: string | null;
  showAuth: boolean;
  lowestWeeklyPrice: number;
  totalOpenBeds: number;
  todayStr: string;
}

interface DropdownOption {
  value: string;
  label: string;
  sublabel?: string;
}

function CustomSelect({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: DropdownOption[];
  value: string;
  onChange: (val: string) => void;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const selected = options[selectedIndex] || options[0];

  useEffect(() => {
    const handleDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", handleDocClick);
    return () => document.removeEventListener("click", handleDocClick);
  }, []);

  const toggleOpen = (next: boolean) => {
    setOpen(next);
    if (next) setActiveIdx(selectedIndex);
  };

  const pick = (idx: number) => {
    const opt = options[idx];
    if (!opt) return;
    onChange(opt.value);
    setOpen(false);
    btnRef.current?.focus();
  };

  return (
    <span ref={wrapRef} className={`hoj-dd ${open ? "open" : ""}`}>
      <button
        ref={btnRef}
        type="button"
        className="hoj-ddb"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleOpen(!open);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) {
              toggleOpen(true);
            } else {
              setActiveIdx(
                (prev) => (prev + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length
              );
            }
          } else if ((e.key === "Enter" || e.key === " ") && open) {
            e.preventDefault();
            pick(activeIdx);
          } else if (e.key === "Escape" && open) {
            e.stopPropagation();
            setOpen(false);
          }
        }}
      >
        <span className="truncate">{selected?.label}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <ul className="hoj-dl" role="listbox" aria-label={ariaLabel}>
        {options.map((opt, idx) => {
          const isSel = opt.value === selected?.value;
          return (
            <li
              key={opt.value}
              role="option"
              aria-selected={isSel}
              className={idx === activeIdx ? "act" : ""}
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                pick(idx);
              }}
            >
              <b>{opt.label}</b>
              {opt.sublabel && <small>{opt.sublabel}</small>}
            </li>
          );
        })}
      </ul>
    </span>
  );
}

const TILE_GRADIENTS = [
  "linear-gradient(160deg,#FF7A2F,#C2300A)",
  "linear-gradient(160deg,#E8892A,#B8400C)",
  "linear-gradient(160deg,#3A1F10,#8A3A12)",
  "linear-gradient(160deg,#D9480F,#7A2408)",
];

function BunkIllustration() {
  return (
    <svg className="hoj-il" viewBox="0 0 220 170" aria-hidden="true">
      <path d="M20 10v155M200 10v155M20 70h180M20 140h180M20 52h180M20 122h180" />
      <rect x="28" y="38" width="40" height="14" rx="7" />
      <rect x="28" y="108" width="40" height="14" rx="7" />
      <path d="M80 52c20-10 60-10 110 0M80 122c20-10 60-10 110 0" />
      <path d="M175 70v70M192 70v70M175 88h17M175 106h17M175 124h17" />
    </svg>
  );
}

function BedIllustration() {
  return (
    <svg className="hoj-il" viewBox="0 0 220 170" aria-hidden="true">
      <path d="M20 60v100M20 60h14a6 6 0 016 6v40M20 120h170v40M20 106h170a10 10 0 0110 10v4" />
      <rect x="44" y="88" width="44" height="18" rx="9" />
      <path d="M96 106c10-14 40-16 94-8" />
      <path d="M150 30l14-16 14 16zM164 30v28M150 58h28" />
    </svg>
  );
}

function CctvSvg() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16.75 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.97" />
      <path d="M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z" />
      <path d="M2 19h3.76a2 2 0 0 0 1.8-1.1L9 15" />
      <path d="M2 21v-4" />
      <path d="M7 9h.01" />
    </svg>
  );
}

function CookingPotSvg() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12h20" />
      <path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
      <path d="m4 8 16-4" />
      <path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8" />
    </svg>
  );
}

function ParkingSvg() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
    </svg>
  );
}

function formatNaira(n: number) {
  return "₦" + Number(n || 0).toLocaleString();
}

function getRoomStatusText(item: HomeListing) {
  if (item.status === "MAINTENANCE") return "Maint.";
  const open = Math.max(0, (item.capacity || 0) - (item.occupied || 0));
  return open > 0 ? `${open} open` : "Full";
}

function getHouseBadge(houseName?: string) {
  if (!houseName) return "HOJ";
  const colonIdx = houseName.indexOf(":");
  return colonIdx > 0 ? houseName.slice(0, colonIdx).trim() : houseName;
}

export default function HomeClient({
  listings,
  houses,
  testimonials,
  galleryImages,
  whatsapp,
  whatsappLink,
  contactEmail,
  heroImageUrl,
  logoUrl,
  showAuth,
  lowestWeeklyPrice,
  totalOpenBeds,
  todayStr,
}: HomeClientProps) {
  const router = useRouter();
  const { data: session } = useSession();

  const [selectedRoomIdx, setSelectedRoomIdx] = useState(0);
  const [checkInDate, setCheckInDate] = useState(todayStr);
  const [bookingMode, setBookingMode] = useState<"new" | "renew">("new");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Slide-over drawer state
  const [drawerIdx, setDrawerIdx] = useState<number | null>(null);
  const [drawerPhotoIdx, setDrawerPhotoIdx] = useState(0);
  const [weeks, setWeeks] = useState(1);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Interactive map pin state
  const [activePin, setActivePin] = useState<string>("p1");

  // Hero scroll parallax refs
  const heroRef = useRef<HTMLElement>(null);
  const hcRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onScroll = () => {
      const y = Math.min(window.scrollY, 900);
      if (heroRef.current) {
        heroRef.current.style.setProperty("--y", `${y * 0.3}px`);
      }
      if (hcRef.current) {
        hcRef.current.style.transform = `translateY(${-y * 0.12}px)`;
        hcRef.current.style.opacity = String(Math.max(0, 1 - y / 800));
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerIdx(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openDrawer = (idx: number) => {
    setDrawerIdx(idx);
    setDrawerPhotoIdx(0);
    setWeeks(1);
    setTimeout(() => closeBtnRef.current?.focus(), 40);
  };

  const roomOptions: DropdownOption[] = listings.map((r, i) => ({
    value: String(i),
    label: r.title,
    sublabel: `${formatNaira(r.price)}/wk · ${getRoomStatusText(r)}`,
  }));

  const bookingOptions: DropdownOption[] = [
    { value: "new", label: "New booking" },
    { value: "renew", label: "Extend my stay" },
  ];

  const weekOptions: DropdownOption[] = [1, 2, 3, 4, 8, 12].map((n) => ({
    value: String(n),
    label: `${n} week${n > 1 ? "s" : ""}`,
  }));

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (bookingMode === "renew") {
      router.push(`/book?mode=renew&checkInDate=${encodeURIComponent(checkInDate)}`);
    } else {
      openDrawer(selectedRoomIdx);
    }
  };

  const activeDrawerRoom = drawerIdx !== null ? listings[drawerIdx] : null;
  const activeDrawerOpenCount = activeDrawerRoom
    ? activeDrawerRoom.status === "MAINTENANCE"
      ? 0
      : Math.max(0, (activeDrawerRoom.capacity || 0) - (activeDrawerRoom.occupied || 0))
    : 0;

  const authHref =
    session?.user?.role === "ADMIN" || session?.user?.role === "SUPER_ADMIN"
      ? "/admin"
      : "/dashboard";
  const authLabel =
    session?.user?.role === "ADMIN" || session?.user?.role === "SUPER_ADMIN"
      ? "Admin"
      : "Dashboard";

  const heroBg = heroImageUrl || "/images/hero-hoj.jpg";

  const defaultReviews: HomeTestimonial[] = [
    {
      id: "r1",
      rating: 5,
      content: "Comfortable and affordable accommodation in Lagos. Thank you HOJ.",
      authorName: "Stephanie",
      role: "worker",
    },
    {
      id: "r2",
      rating: 5,
      content: "Really cool, and the price is competitive.",
      authorName: "Chisom Ejimofor",
      role: "student",
    },
    {
      id: "r3",
      rating: 4,
      content: "Honestly a great, very cool space.",
      authorName: "Lucy Antony",
      role: "student",
    },
  ];
  const displayReviews = testimonials.length > 0 ? testimonials : defaultReviews;

  const pinIds = ["p1", "p2", "p3", "p4"];
  const getHousePinId = (name: string, idx: number) => {
    const lower = name.toLowerCase();
    if (lower.includes("garden")) return "p4";
    if (lower.includes("hoj 3")) return "p3";
    if (lower.includes("hoj 2")) return "p2";
    if (lower.includes("hoj 1")) return "p1";
    return pinIds[idx] || "p1";
  };

  const marqueeItems = [
    "Steady power",
    "Free Wi-Fi",
    "24/7 CCTV",
    "Solar backup",
    "Clean water",
    "Kitchen access",
  ];

  return (
    <div className="hoj-home pb-6">
      {/* ── PHOTO HERO + GLASS NAV + GLASS BOOKING BAR ── */}
      <header
        ref={heroRef}
        className="hoj-hero"
        style={{
          backgroundImage: `linear-gradient(180deg, rgba(26,14,6,.4), rgba(26,14,6,0) 30%, rgba(26,14,6,.2) 55%, rgba(26,14,6,.85)), linear-gradient(120deg, rgba(255,90,31,.25), transparent 70%), url('${heroBg}')`,
        }}
      >
        <nav className="hoj-nav" aria-label="Main navigation">
          <Link href="/" className="hoj-lg !p-0 hover:!bg-transparent" aria-label="HOJ Hostel home">
            {logoUrl ? (
              <span className="w-7 h-7 rounded-full bg-white p-0.5 flex items-center justify-center overflow-hidden">
                <img src={logoUrl} alt="HOJ Hostel" className="w-full h-full object-contain" />
              </span>
            ) : (
              <svg viewBox="0 0 32 32" aria-hidden="true" className="w-7 h-7">
                <circle cx="16" cy="16" r="15" fill="#F5B83D" />
                <path d="M8 23v-8l8-6 8 6v8h-5v-5h-6v5z" fill="#7A2408" />
              </svg>
            )}
            <span>HOJ Hostel</span>
          </Link>

          <div className="hoj-nav-links flex items-center gap-0.5">
            <a href="#rooms">Rooms</a>
            <a href="#amenities">Amenities</a>
            <a href="#locations">Locations</a>
            <Link href="/availability">Availability</Link>
            <a href="#faq">FAQ</a>
            <a href="#contact">Contact</a>
            {session ? (
              <Link href={authHref}>{authLabel}</Link>
            ) : showAuth ? (
              <Link href="/login">Login</Link>
            ) : null}
          </div>

          <Link className="hoj-c ml-auto" href="/book">
            Book a room
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle mobile menu"
            className="min-[821px]:hidden w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white ml-1"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>

        {/* Mobile Nav Dropdown inside Hero */}
        {mobileMenuOpen && (
          <div className="min-[821px]:hidden relative z-20 mx-auto mt-2 w-[min(360px,calc(100%-24px))] rounded-3xl bg-[#1A0E06]/90 backdrop-blur-xl border border-white/20 p-3 flex flex-col gap-1 text-sm shadow-2xl">
            <a
              href="#rooms"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-2xl hover:bg-white/10"
            >
              Rooms
            </a>
            <a
              href="#amenities"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-2xl hover:bg-white/10"
            >
              Amenities
            </a>
            <a
              href="#locations"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-2xl hover:bg-white/10"
            >
              Locations
            </a>
            <Link
              href="/availability"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-2xl hover:bg-white/10"
            >
              Live Availability
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-2xl hover:bg-white/10"
            >
              Pricing
            </Link>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-2xl hover:bg-white/10"
            >
              FAQ
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-2xl hover:bg-white/10"
            >
              Contact
            </a>
            {session ? (
              <Link
                href={authHref}
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 rounded-2xl text-[#F5B83D] font-medium hover:bg-white/10"
              >
                {authLabel}
              </Link>
            ) : showAuth ? (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 rounded-2xl text-[#F5B83D] font-medium hover:bg-white/10"
              >
                Resident Login
              </Link>
            ) : null}
          </div>
        )}

        <div className="hoj-hc" ref={hcRef}>
          <div>
            <span className="hoj-pill">
              House of Jesse · Olokonla, Ajah · from {formatNaira(lowestWeeklyPrice)}/week
            </span>
            <h1 className="hoj-h1">
              <span className="ln">
                <span>A home away</span>
              </span>
              <span className="ln">
                <span>
                  from home <em>in Lagos.</em>
                </span>
              </span>
            </h1>

            <form className="hoj-sb hoj-glass" onSubmit={handleHeroSubmit}>
              <div className="hoj-field">
                <span className="block opacity-80 mb-0.5">Room</span>
                <CustomSelect
                  options={roomOptions}
                  value={String(selectedRoomIdx)}
                  onChange={(v) => setSelectedRoomIdx(Number(v))}
                  ariaLabel="Select room"
                />
              </div>

              <label className="hoj-field">
                <span className="block opacity-80 mb-0.5">Check-in</span>
                <input
                  type="date"
                  min={todayStr}
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                />
              </label>

              <div className="hoj-field border-r-0">
                <span className="block opacity-80 mb-0.5">Booking</span>
                <CustomSelect
                  options={bookingOptions}
                  value={bookingMode}
                  onChange={(v) => setBookingMode(v as "new" | "renew")}
                  ariaLabel="Select booking type"
                />
              </div>

              <button type="submit">Book this space</button>
            </form>
          </div>

          <div className="hoj-live hoj-glass">
            <small className="opacity-85">Open beds right now</small>
            <b className="hoj-s">{totalOpenBeds} open</b>
            <div className="mt-2">
              {listings.slice(0, 4).map((item, idx) => (
                <button
                  key={item.id || item.title}
                  type="button"
                  onClick={() => openDrawer(idx)}
                  className="hoj-live-row w-full text-left bg-transparent border-x-0 border-b-0 cursor-pointer hover:opacity-100 transition-opacity"
                >
                  <span className="truncate pr-2">{item.title}</span>
                  <i className="shrink-0">{getRoomStatusText(item)}</i>
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* ── MARQUEE ── */}
      <div className="hoj-mq" aria-hidden="true">
        <div className="hoj-mq-track hoj-s">
          {[...marqueeItems, ...marqueeItems].map((label, idx) => (
            <span key={`${label}-${idx}`}>{label}</span>
          ))}
        </div>
      </div>

      {/* ── ROOMS BENTO ── */}
      <section id="rooms" className="hoj-sec scroll-mt-10">
        <div className="hoj-w">
          <div className="hoj-hd">
            <h2 className="hoj-h2">
              Rooms for
              <br />
              every stay
            </h2>
            <p>
              Clean, quiet bed spaces and private rooms, charged weekly. Staying a month? Multiply
              by four.
            </p>
          </div>

          <div className="hoj-bento">
            {listings.map((item, idx) => {
              const isShared =
                item.capacity > 1 || item.title.toLowerCase().includes("bed");
              const houseBadge = getHouseBadge(item.house?.name);
              const coverPhoto =
                Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : null;
              const featureSummary =
                item.amenities && item.amenities.length > 0
                  ? item.amenities.slice(0, 4).join(", ")
                  : "All amenities included";
              return (
                <button
                  key={item.id || item.title}
                  type="button"
                  className={`hoj-r ${coverPhoto ? "has-photo" : ""}`}
                  style={{ background: TILE_GRADIENTS[idx % TILE_GRADIENTS.length] }}
                  onClick={() => openDrawer(idx)}
                >
                  {coverPhoto ? (
                    <>
                      <img src={coverPhoto} alt={item.title} className="hoj-r-photo" />
                      <span className="hoj-r-scrim" aria-hidden="true" />
                    </>
                  ) : isShared ? (
                    <BunkIllustration />
                  ) : (
                    <BedIllustration />
                  )}
                  <span>
                    <span className="hoj-tg">{houseBadge}</span>
                    <span className="hoj-tg">{getRoomStatusText(item)}</span>
                  </span>
                  <span>
                    <h3>{item.title}</h3>
                    <p>{featureSummary}</p>
                    <p className="mt-2.5 font-semibold">{formatNaira(item.price)} / week</p>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── AMENITIES BENTO ── */}
      <section id="amenities" className="hoj-sec pt-0 scroll-mt-10">
        <div className="hoj-w">
          <div className="hoj-hd">
            <h2 className="hoj-h2">Included with your stay</h2>
          </div>

          <div className="hoj-ab">
            <div className="pw">
              <Zap className="glyph" aria-hidden="true" />
              <span />
              <div>
                <h4 style={{ fontSize: "clamp(2.6rem,4.5vw,4rem)" }}>Power that stays on</h4>
                <p>
                  Steady electricity backed by solar, an inverter and a generator. Study, charge
                  and sleep with the fan on.
                </p>
                <div className="hoj-trio">
                  <span>
                    <Zap aria-hidden="true" />
                    Steady supply
                  </span>
                  <span>
                    <Sun aria-hidden="true" />
                    Solar &amp; inverter
                  </span>
                  <span>
                    <BatteryCharging aria-hidden="true" />
                    Generator
                  </span>
                </div>
              </div>
            </div>

            <div className="sc big">
              <CctvSvg />
              <div>
                <h4>Watched 24/7</h4>
                <p>CCTV across every property.</p>
              </div>
            </div>

            <div className="wf big">
              <Wifi aria-hidden="true" />
              <div>
                <h4>Fast Wi-Fi</h4>
                <p>Included with every bed.</p>
              </div>
            </div>

            <div className="big">
              <Droplets aria-hidden="true" />
              <div>
                <h4>Clean water</h4>
                <p>Constant supply, day and night.</p>
              </div>
            </div>

            <div className="big">
              <HomeIcon aria-hidden="true" />
              <div>
                <h4>Quiet estates</h4>
                <p>Homes in residential estates around Olokonla.</p>
              </div>
            </div>

            <div className="lv hoj-lv">
              <h4 className="mr-6">Everyday living</h4>
              <ul>
                <li>
                  <CookingPotSvg />
                  Shared kitchen
                </li>
                <li>
                  <Sparkles aria-hidden="true" />
                  Regular cleaning
                </li>
                <li>
                  <Shirt aria-hidden="true" />
                  Wardrobes &amp; storage
                </li>
                <li>
                  <ParkingSvg />
                  Parking space
                </li>
              </ul>
            </div>
          </div>

          <div className="hoj-who">
            <span>Students</span>
            <span>NYSC members</span>
            <span>Young professionals</span>
            <span>Travellers</span>
            <span>Starters new to Lagos</span>
          </div>
        </div>
      </section>

      {/* ── HOW BOOKING WORKS ── */}
      <section className="hoj-sec pt-0">
        <div className="hoj-w">
          <div className="hoj-hd">
            <h2 className="hoj-h2">How booking works</h2>
            <p>No reservations ahead. Beds go first come, first served.</p>
          </div>
          <div className="hoj-steps">
            <div>
              <h4>Pick your space</h4>
              <p>Choose a bed space or private room and check it&apos;s open today.</p>
            </div>
            <div>
              <h4>Send a request</h4>
              <p>Book online or on WhatsApp. Inspections are welcome before you pay.</p>
            </div>
            <div>
              <h4>Pay and move in</h4>
              <p>Once approved, we send bank details. Share your receipt and your bed is yours.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOUR HOMES IN AJAH + INTERACTIVE MAP ── */}
      <section id="locations" className="hoj-sec pt-0 scroll-mt-10">
        <div className="hoj-w">
          <div className="hoj-hd">
            <div>
              <h2 className="hoj-h2">Four homes in Ajah</h2>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-2">
              <p>All in the Olokonla and Ajah axis of Lagos.</p>
              <Link
                href="/locations"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF5A1F] hover:underline"
              >
                View full location details <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="hoj-mp">
            <svg
              viewBox="0 0 480 340"
              role="img"
              aria-label="Illustrated map of the four HOJ hostels around Olokonla and Ajah"
            >
              <path
                d="M0 0h480v70c-60 20-120-10-200 8S80 60 0 90z"
                fill="#FFE2A0"
                opacity=".55"
              />
              <text x="24" y="36" className="hoj-mt">
                Lagos Lagoon
              </text>
              <path className="hoj-rd" strokeWidth="14" d="M-10 250C120 230 300 240 490 215" />
              <text x="300" y="268" className="hoj-mt">
                Lekki–Epe Expressway
              </text>
              <path
                className="hoj-rd"
                strokeWidth="6"
                d="M140 245L170 110M330 232L360 100M250 238L240 150Q236 120 300 110M60 248L80 320"
              />
              <text x="58" y="300" className="hoj-mt">
                DKK bus stop
              </text>
              <text x="180" y="300" className="hoj-mt">
                Ajah
              </text>
              <text x="370" y="150" className="hoj-mt">
                Olokonla
              </text>

              <g className={`hoj-pin ${activePin === "p1" ? "on" : ""}`} id="p1">
                <circle className="rg" cx="300" cy="110" r="10" />
                <circle cx="300" cy="110" r="10" />
                <text x="316" y="105">
                  HOJ 1
                </text>
              </g>
              <g className={`hoj-pin ${activePin === "p3" ? "on" : ""}`} id="p3">
                <circle className="rg" cx="330" cy="168" r="10" />
                <circle cx="330" cy="168" r="10" />
                <text x="346" y="185">
                  HOJ 3
                </text>
              </g>
              <g className={`hoj-pin ${activePin === "p2" ? "on" : ""}`} id="p2">
                <circle className="rg" cx="362" cy="100" r="10" />
                <circle cx="362" cy="100" r="10" />
                <text x="378" y="96">
                  HOJ 2
                </text>
              </g>
              <g className={`hoj-pin ${activePin === "p4" ? "on" : ""}`} id="p4">
                <circle className="rg" cx="74" cy="285" r="10" />
                <circle cx="74" cy="285" r="10" />
                <text x="92" y="280">
                  HOJ Garden
                </text>
              </g>
            </svg>

            <div className="hoj-lc">
              {houses.slice(0, 4).map((house, idx) => {
                const pin = getHousePinId(house.name, idx);
                const shortTitle = getHouseBadge(house.name);
                return (
                  <div
                    key={house.id || house.name}
                    tabIndex={0}
                    role="button"
                    className={`hoj-lc-card ${activePin === pin ? "active" : ""}`}
                    onMouseEnter={() => setActivePin(pin)}
                    onFocus={() => setActivePin(pin)}
                    onClick={() => setActivePin(pin)}
                  >
                    <p>{house.location}</p>
                    <h4>{shortTitle}</h4>
                    {idx === 0 && (
                      <p className="mt-1">Main location, every amenity.</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-3 text-[color:var(--mut)] text-[0.85rem]">
            Map is illustrative, not to scale.
          </p>
        </div>
      </section>

      {/* ── GALLERY (ONLY IF ADMIN UPLOADED PHOTOS) ── */}
      {galleryImages.length > 0 && (
        <section id="gallery" className="hoj-sec pt-0 scroll-mt-10">
          <div className="hoj-w">
            <div className="hoj-hd">
              <h2 className="hoj-h2">Inside HOJ Hostel</h2>
              <p>Real photos across our Olokonla and Ajah properties.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {galleryImages.slice(0, 8).map((img) => (
                <div
                  key={img.id}
                  className="rounded-[24px] overflow-hidden border border-[color:var(--line)] bg-[color:var(--card)] relative aspect-[4/3]"
                >
                  <img
                    src={img.url}
                    alt={img.caption || "HOJ Hostel gallery"}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  {img.caption && (
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-[#1A0E06]/90 to-transparent">
                      <span className="text-white text-sm font-medium">{img.caption}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── RESIDENT REVIEWS ── */}
      <section className="hoj-sec pt-0">
        <div className="hoj-w">
          <div className="hoj-hd">
            <h2 className="hoj-h2">What residents say</h2>
          </div>
          <div className="hoj-rv">
            {displayReviews.map((t, idx) => (
              <div key={t.id || idx}>
                <div className="text-[#FF5A1F] tracking-wider" aria-label={`${t.rating} out of 5 stars`}>
                  {Array(Math.max(1, Math.min(5, t.rating || 5)))
                    .fill("★")
                    .join("")}
                </div>
                <q>{t.content}</q>
                <p>
                  <b>{t.authorName}</b>
                  {t.role ? `, ${t.role}` : ""}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <FAQSection />

      {/* ── CONTACT ── */}
      <section id="contact" className="hoj-sec pt-0 pb-10 scroll-mt-10">
        <div className="hoj-w">
          <div className="hoj-hd">
            <h2 className="hoj-h2">Get in touch</h2>
            <p>Front desk support, inspections, and direct inquiries.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <div className="bg-[color:var(--card)] border border-[color:var(--line)] rounded-[28px] p-7 md:p-9 space-y-3">
              <div className="p-4 rounded-2xl bg-[color:var(--bg)] border border-[color:var(--line)]">
                <strong className="flex items-center gap-2 text-xs uppercase tracking-wider text-[color:var(--mut)] mb-1">
                  <Phone size={13} className="text-[#FF5A1F]" /> WhatsApp / Front Desk
                </strong>
                <span className="font-medium text-sm">{whatsapp}</span>
              </div>

              <div className="p-4 rounded-2xl bg-[color:var(--bg)] border border-[color:var(--line)]">
                <strong className="flex items-center gap-2 text-xs uppercase tracking-wider text-[color:var(--mut)] mb-1">
                  <Mail size={13} className="text-[#FF5A1F]" /> Email
                </strong>
                <span className="font-medium text-sm">{contactEmail}</span>
              </div>

              {houses.slice(0, 4).map((h) => (
                <div
                  key={h.id || h.name}
                  className="p-4 rounded-2xl bg-[color:var(--bg)] border border-[color:var(--line)]"
                >
                  <strong className="flex items-center gap-2 text-xs uppercase tracking-wider text-[color:var(--mut)] mb-1">
                    <MapPin size={13} className="text-[#FF5A1F]" /> {h.name}
                  </strong>
                  <span className="font-medium text-sm">{h.location}</span>
                </div>
              ))}

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="hoj-big text-center"
              >
                Chat on WhatsApp
              </a>
            </div>

            <ContactForm />
          </div>
        </div>
      </section>

      {/* ── SLIDE-OVER ROOM CALCULATOR DRAWER ── */}
      <div className={`hoj-bk ${activeDrawerRoom ? "open" : ""}`}>
        <div className="hoj-sh" onClick={() => setDrawerIdx(null)} />
        <aside className="hoj-dr" role="dialog" aria-modal="true" aria-label="Room calculator">
          {activeDrawerRoom && (
            <>
              <button
                ref={closeBtnRef}
                type="button"
                className="hoj-x"
                aria-label="Close"
                onClick={() => setDrawerIdx(null)}
              >
                ✕
              </button>

              <p className="text-[color:var(--mut)] m-0 mb-1.5 text-sm">
                {getHouseBadge(activeDrawerRoom.house?.name)} · {getRoomStatusText(activeDrawerRoom)}
              </p>
              <h3>{activeDrawerRoom.title}</h3>
              <p className="text-[color:var(--mut)] text-sm mt-2">
                {activeDrawerRoom.amenities && activeDrawerRoom.amenities.length > 0
                  ? activeDrawerRoom.amenities.join(" · ")
                  : "All hostel amenities included"}
              </p>

              {Array.isArray(activeDrawerRoom.images) && activeDrawerRoom.images.length > 0 && (
                <div className="mt-4 space-y-2">
                  <div className="rounded-2xl overflow-hidden border border-[color:var(--line)] aspect-[16/10]">
                    <img
                      src={
                        activeDrawerRoom.images[drawerPhotoIdx] ||
                        activeDrawerRoom.images[0]
                      }
                      alt={activeDrawerRoom.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {activeDrawerRoom.images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {activeDrawerRoom.images.map((imgUrl, pIdx) => (
                        <button
                          key={`${imgUrl}-${pIdx}`}
                          type="button"
                          onClick={() => setDrawerPhotoIdx(pIdx)}
                          aria-label={`View photo ${pIdx + 1}`}
                          className={`w-14 h-10 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                            pIdx === drawerPhotoIdx
                              ? "border-[#FF5A1F]"
                              : "border-transparent opacity-70 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`${activeDrawerRoom.title} ${pIdx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="hoj-op">
                <span>Weeks</span>
                <CustomSelect
                  options={weekOptions}
                  value={String(weeks)}
                  onChange={(v) => setWeeks(Number(v))}
                  ariaLabel="Select number of weeks"
                />
              </div>

              <div className="hoj-sum">
                <span className="text-[color:var(--mut)]">Total</span>
                <span className="hoj-s" style={{ fontSize: "2.4rem", lineHeight: 1 }}>
                  {formatNaira(activeDrawerRoom.price * weeks)}
                </span>
              </div>

              <p className="text-[color:var(--mut)] text-[0.92rem] mt-4">
                Pay after approval. We&apos;ll send bank details by email and WhatsApp.
              </p>

              {activeDrawerOpenCount > 0 ? (
                <Link
                  className="hoj-big"
                  href={`/book?listingId=${encodeURIComponent(
                    activeDrawerRoom.id
                  )}&checkInDate=${encodeURIComponent(checkInDate)}&weeks=${weeks}`}
                >
                  Send booking request
                </Link>
              ) : (
                <a
                  className="hoj-big"
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Full now · ask on WhatsApp
                </a>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

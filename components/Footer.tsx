"use client";

import Link from "next/link";
import { Instagram, Facebook } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

function TikTokIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.3 0 .59.04.86.12V9.01a6.16 6.16 0 0 0-.86-.06 6.29 6.29 0 0 0-6.29 6.29A6.29 6.29 0 0 0 9.49 21.5a6.29 6.29 0 0 0 6.29-6.29V8.86a8.28 8.28 0 0 0 3.81.94V6.69Z" />
    </svg>
  );
}

interface HelperListingSummary {
  title: string;
  price: number;
  statusText: string;
}

interface ChatBubble {
  id: number;
  who: "me" | "it";
  text: string;
}

export default function Footer() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [helperListings, setHelperListings] = useState<HelperListingSummary[]>([]);
  const [helperOpen, setHelperOpen] = useState(false);
  const [messages, setMessages] = useState<ChatBubble[]>([
    {
      id: 0,
      who: "it",
      text: "Pick a question below, or chat with a real person on WhatsApp.",
    },
  ]);
  const msgContainerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data && typeof data === "object") setSettings(data);
      })
      .catch(() => { });

    fetch("/api/listings")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setHelperListings(
            data.map((l: any) => {
              const open =
                l.status === "MAINTENANCE"
                  ? 0
                  : Math.max(0, (Number(l.capacity) || 0) - (Number(l.occupied) || 0));
              return {
                title: l.title,
                price: Number(l.price) || 0,
                statusText:
                  l.status === "MAINTENANCE"
                    ? "Maintenance"
                    : open > 0
                      ? `${open} open`
                      : "Full",
              };
            })
          );
        }
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    const el = msgContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, helperOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setHelperOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  const whatsappDigits = (settings.whatsapp_number || "2348145416775").replace(/\D/g, "");
  const hasTawkTo = Boolean(settings.tawkto_property_id && settings.tawkto_widget_id);
  const whatsappHref = `https://wa.me/${whatsappDigits}`;
  const formattedWhatsapp = whatsappDigits.startsWith("234")
    ? `+234 ${whatsappDigits.slice(3, 6)} ${whatsappDigits.slice(6, 9)} ${whatsappDigits.slice(9)}`
    : settings.whatsapp_number || "+234 814 541 6775";
  const contactEmail = settings.contact_email || "info@hojhostel.com";

  const liveAvailabilityReply =
    helperListings.length > 0
      ? helperListings.map((r) => `${r.title}: ${r.statusText}`).join(" · ") +
      ". Availability changes often, so confirm on WhatsApp before you visit."
      : "7 Bed Spaces: 5 open · 14 Bed Spaces: 11 open · Single Room A: Full · Single Room B: 1 open. Availability changes often, so confirm on WhatsApp before you visit.";

  const quickQA: Record<string, string> = {
    "How much is it?":
      "Bed spaces are ₦30,000 or ₦40,000 a week. Private rooms are ₦40,000 or ₦70,000 a week. For a month, multiply by four.",
    "Any beds open?": liveAvailabilityReply,
    "Where are you?":
      "Four hostels in Olokonla and Ajah, Lagos: HOJ 1 and HOJ 3 in Golden Rays Estate, HOJ 2 in Greenland Estate, and HOJ Garden off DKK bus stop.",
    "How do I pay?": `Send a booking request. Once it's approved, we send bank details by email and WhatsApp. Pay before check-in and share your receipt on WhatsApp (${formattedWhatsapp}).`,
    "Can I inspect first?":
      "Yes. Inspections are welcome, depending on scheduling and what's free.",
    "Can I reserve ahead?":
      "No, beds go first come, first served. Message us when you're ready to move in.",
    "What's included?":
      "Wi-Fi, steady power with solar and generator backup, clean water, kitchen access, cleaning, wardrobes and 24/7 CCTV.",
    "Any discounts?":
      "Longer stays may get one. After 5 renewals you get 3% off every renewal.",
  };

  const handleQuestionClick = (q: string) => {
    const userMsgId = Date.now();
    setMessages((prev) => [...prev, { id: userMsgId, who: "me", text: q }]);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: userMsgId + 1, who: "it", text: quickQA[q] },
      ]);
    }, 300);
  };

  return (
    <>
      <footer className="hoj-footer">
        <h2 className="hoj-s">Ready to move in?</h2>

        <div className="hoj-fc">
          <Link href="/book">Book online</Link>
          <Link href="/book?mode=renew">Extend my stay</Link>
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
            WhatsApp the front desk
          </a>
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/15 text-sm">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 opacity-80">
            <Link href="/availability" className="hover:text-[#F5B83D] transition-colors">
              Availability
            </Link>
            <Link href="/pricing" className="hover:text-[#F5B83D] transition-colors">
              Pricing
            </Link>
            <Link href="/locations" className="hover:text-[#F5B83D] transition-colors">
              Locations
            </Link>
            <Link href="/login" className="hover:text-[#F5B83D] transition-colors">
              Resident Login
            </Link>
            {settings.social_instagram && (
              <a
                href={settings.social_instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex items-center hover:text-[#F5B83D] transition-colors"
              >
                <Instagram size={16} />
              </a>
            )}
            {settings.social_facebook && (
              <a
                href={settings.social_facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="inline-flex items-center hover:text-[#F5B83D] transition-colors"
              >
                <Facebook size={16} />
              </a>
            )}
            {settings.social_tiktok && (
              <a
                href={settings.social_tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="inline-flex items-center hover:text-[#F5B83D] transition-colors"
              >
                <TikTokIcon size={16} />
              </a>
            )}
          </div>

          <p className="m-0 opacity-65 text-xs sm:text-sm">
            © {new Date().getFullYear()} House of Jesse / HOJ Hostel · Olokonla, Ajah, Lagos
          </p>
        </div>
      </footer>

      {/* Ask HOJ Helper Dialog */}
      <div
        className={`hoj-hp ${helperOpen ? "on" : ""} ${hasTawkTo ? "left-side" : ""}`}
        id="hp"
        role="dialog"
        aria-label="HOJ helper"
        aria-hidden={!helperOpen}
      >
        <div className="hoj-hh">
          <b>Hi, how can we help?</b>
          <small>Quick answers from the HOJ front desk</small>
        </div>
        <div className="hoj-hm" ref={msgContainerRef}>
          {messages.map((m) => (
            <div key={m.id} className={`hoj-bb ${m.who}`}>
              {m.text}
            </div>
          ))}
        </div>
        <div className="hoj-hq">
          {Object.keys(quickQA).map((q) => (
            <button key={q} type="button" onClick={() => handleQuestionClick(q)}>
              {q}
            </button>
          ))}
        </div>
        <a
          className="hoj-hf"
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          Chat on WhatsApp
        </a>
      </div>

      {/* Floating Ask HOJ Pill */}
      <button
        type="button"
        className={`hoj-wa ${hasTawkTo ? "left-side" : ""}`}
        aria-expanded={helperOpen}
        aria-controls="hp"
        onClick={() => setHelperOpen((o) => !o)}
      >
        <span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-4-1z" />
            <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 01-1.8-1.8l.8-1-1-2z" />
          </svg>
        </span>
        <b>Ask HOJ</b>
      </button>
    </>
  );
}

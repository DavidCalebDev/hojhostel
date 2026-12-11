"use client";

import { useState, useEffect } from "react";
import { Send, CheckCircle2, AlertCircle, RefreshCw, MessageSquare } from "lucide-react";

export default function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [captcha, setCaptcha] = useState({ num1: 0, num2: 0, answer: 0, input: "" });

  const generateCaptcha = () => {
    const n1 = Math.floor(Math.random() * 9) + 1;
    const n2 = Math.floor(Math.random() * 9) + 1;
    setCaptcha({ num1: n1, num2: n2, answer: n1 + n2, input: "" });
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const resetForm = () => {
    setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
    setSuccess(false);
    setError("");
    generateCaptcha();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    if (parseInt(captcha.input) !== captcha.answer) {
      setError("Incorrect verification sum. Please check the numbers and try again.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          captchaAnswer: captcha.answer,
          captchaInput: captcha.input,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to send inquiry");
        generateCaptcha();
      } else {
        setSuccess(true);
      }
    } catch {
      setError("Something went wrong. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="bg-[color:var(--card)] border border-[color:var(--line)] rounded-[28px] p-10 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#FFE2A0] flex items-center justify-center text-[#7A2408] mb-5">
          <CheckCircle2 size={34} />
        </div>
        <h3 className="hoj-s text-3xl mb-2 text-[color:var(--ink)]">Inquiry Received!</h3>
        <p className="text-[color:var(--mut)] text-sm mb-4 max-w-md mx-auto leading-relaxed">
          Thank you for reaching out to House of Jesse (HOJ Hostel). We have sent an automated
          confirmation to <strong className="text-[color:var(--ink)]">{formData.email}</strong> and
          our management team will respond shortly.
        </p>
        <div className="p-4 rounded-2xl bg-[color:var(--bg)] border border-[color:var(--line)] text-xs text-[color:var(--ink)] mb-6 text-left max-w-md mx-auto">
          <strong className="block mb-1">Quick Automated Reference:</strong>
          <span>
            • Weekly Rates: ₦30,000 – ₦70,000 / week
            <br />• Locations: Golden Rays Estate &amp; Greenland Estate, Olokonla, Ajah
            <br />• Returning Residents: Renew in 3 clicks on the Bookings page
          </span>
        </div>
        <button
          type="button"
          onClick={resetForm}
          className="px-7 py-3 rounded-full bg-[#FF5A1F] hover:bg-[#D9420C] text-white transition font-semibold text-sm"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[color:var(--card)] border border-[color:var(--line)] rounded-[28px] p-7 md:p-9 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-[0.04] rotate-12 -translate-y-4 translate-x-4 pointer-events-none">
        <MessageSquare size={110} />
      </div>

      <div className="mb-6">
        <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[#FF5A1F] mb-1">
          Direct Message
        </span>
        <h3 className="hoj-s text-3xl mb-1 text-[color:var(--ink)]">Send us a message</h3>
        <p className="text-[color:var(--mut)] text-sm">
          Have a question about rooms or bookings? Fill the form below for a prompt response.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--mut)] mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="John Doe"
              className="w-full bg-[color:var(--bg)] border border-[color:var(--line)] rounded-2xl px-4 py-3 text-[color:var(--ink)] font-medium focus:outline-none focus:border-[#FF5A1F] transition-all placeholder:opacity-50"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--mut)] mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              required
              placeholder="john@example.com"
              className="w-full bg-[color:var(--bg)] border border-[color:var(--line)] rounded-2xl px-4 py-3 text-[color:var(--ink)] font-medium focus:outline-none focus:border-[#FF5A1F] transition-all placeholder:opacity-50"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--mut)] mb-1.5">
              Phone (Optional)
            </label>
            <input
              type="tel"
              placeholder="+234..."
              className="w-full bg-[color:var(--bg)] border border-[color:var(--line)] rounded-2xl px-4 py-3 text-[color:var(--ink)] font-medium focus:outline-none focus:border-[#FF5A1F] transition-all placeholder:opacity-50"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--mut)] mb-1.5">
              Subject *
            </label>
            <input
              type="text"
              required
              placeholder="Room Inquiry"
              className="w-full bg-[color:var(--bg)] border border-[color:var(--line)] rounded-2xl px-4 py-3 text-[color:var(--ink)] font-medium focus:outline-none focus:border-[#FF5A1F] transition-all placeholder:opacity-50"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--mut)] mb-1.5">
            Your Message *
          </label>
          <textarea
            required
            rows={4}
            placeholder="Tell us how we can help you..."
            className="w-full bg-[color:var(--bg)] border border-[color:var(--line)] rounded-2xl px-4 py-3 text-[color:var(--ink)] font-medium focus:outline-none focus:border-[#FF5A1F] transition-all placeholder:opacity-50 resize-none"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          />
        </div>

        <div className="p-3.5 rounded-2xl bg-[color:var(--bg)] border border-[color:var(--line)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[color:var(--mut)]">Quick check:</span>
            <div className="font-bold tracking-wider text-base bg-[color:var(--card)] px-3.5 py-1.5 rounded-xl border border-[color:var(--line)]">
              {captcha.num1} + {captcha.num2} = ?
            </div>
            <button
              type="button"
              onClick={generateCaptcha}
              aria-label="New numbers"
              className="text-[color:var(--mut)] hover:text-[color:var(--ink)] transition p-1"
            >
              <RefreshCw size={16} />
            </button>
          </div>
          <input
            type="number"
            required
            placeholder="Sum"
            value={captcha.input}
            onChange={(e) => setCaptcha({ ...captcha, input: e.target.value })}
            className="w-24 bg-[color:var(--card)] border border-[color:var(--line)] rounded-xl px-3 py-2 text-center font-bold focus:outline-none focus:border-[#FF5A1F]"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-red-500/10 border border-red-400/40 text-red-500 text-sm font-medium">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#FF5A1F] hover:bg-[#D9420C] text-white font-semibold py-4 rounded-[18px] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 text-base"
        >
          {submitting ? (
            <>
              <RefreshCw className="animate-spin" size={18} />
              Sending Inquiry...
            </>
          ) : (
            <>
              <Send size={18} />
              Send Message
            </>
          )}
        </button>

        <p className="text-[11px] text-[color:var(--mut)] text-center mt-2">
          An automated confirmation receipt will be sent to your email immediately.
        </p>
      </form>
    </div>
  );
}

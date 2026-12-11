"use client";

import Link from "next/link";

interface FAQItem {
  question: string;
  answer: React.ReactNode;
}

const faqs: FAQItem[] = [
  {
    question: "Can I reserve a room before I arrive?",
    answer: (
      <p>
        No. Rooms go first come, first served. Check{" "}
        <Link href="/availability" className="text-[#FF5A1F] font-medium underline">
          live availability
        </Link>{" "}
        or message us when you&apos;re ready to move in.
      </p>
    ),
  },
  {
    question: "How do I pay?",
    answer: (
      <p>
        Payment is made before check-in. Once your booking request is approved, we send our bank
        details by email and WhatsApp. Share your receipt on WhatsApp (+234 814 541 6775) to
        confirm.
      </p>
    ),
  },
  {
    question: "Can I inspect before paying?",
    answer: <p>Yes, subject to scheduling and current availability.</p>,
  },
  {
    question: "Do you offer discounts?",
    answer: (
      <p>
        Longer stays may get a discount. Residents who renew 5 times get 3% off every renewal after
        that.
      </p>
    ),
  },
  {
    question: "What are your accommodation rates?",
    answer: (
      <p>
        Shared bed spaces start at ₦30,000 or ₦40,000 per week, and private single rooms are
        ₦40,000 or ₦70,000 per week. Staying a month? Simply multiply the weekly rate by four.{" "}
        <Link href="/pricing" className="text-[#FF5A1F] font-medium underline">
          View full pricing
        </Link>
        .
      </p>
    ),
  },
  {
    question: "Where are your hostels located?",
    answer: (
      <p>
        Golden Rays Estate (HOJ 1 &amp; HOJ 3), Greenland Estate (HOJ 2) in Olokonla, Ajah, and
        HOJ Garden at Jubril Estate off DKK bus stop.{" "}
        <Link href="/locations" className="text-[#FF5A1F] font-medium underline">
          See location details
        </Link>
        .
      </p>
    ),
  },
];

export default function FAQSection() {
  return (
    <section id="faq" className="hoj-sec pt-0 scroll-mt-24">
      <div className="hoj-w">
        <div className="hoj-hd">
          <h2 className="hoj-h2">Questions</h2>
        </div>

        <div>
          {faqs.map((faq, idx) => (
            <details
              key={faq.question}
              open={idx === 0}
              className="border-b border-[color:var(--line)] py-[18px] group"
            >
              <summary className="cursor-pointer text-[1.2rem] font-medium list-none flex items-center justify-between gap-4">
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className="text-xl leading-none text-[color:var(--mut)] group-open:rotate-45 transition-transform select-none"
                >
                  +
                </span>
              </summary>
              <div className="mt-3 text-[color:var(--mut)] max-w-[65ch] text-base leading-relaxed">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

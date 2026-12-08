"use client";

import { useEffect, useMemo, useState } from "react";
import { Trash2, UserCheck, Search, Download } from "lucide-react";

interface GuestVisit {
  id: string;
  guestName: string;
  hostName: string;
  createdAt: string;
}

export default function AdminGuestsPage() {
  const [guests, setGuests] = useState<GuestVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"ALL" | "TODAY">("ALL");

  function load() {
    fetch("/api/guests")
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setGuests(d))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function remove(id: string) {
    if (!confirm("Remove this guest entry?")) return;
    await fetch(`/api/guests?id=${id}`, { method: "DELETE" });
    load();
  }

  const todayStr = new Date().toDateString();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guests.filter((g) => {
      if (filterMode === "TODAY" && new Date(g.createdAt).toDateString() !== todayStr) {
        return false;
      }
      if (!q) return true;
      return (
        g.guestName.toLowerCase().includes(q) || g.hostName.toLowerCase().includes(q)
      );
    });
  }, [guests, query, filterMode, todayStr]);

  const todayCount = guests.filter(
    (g) => new Date(g.createdAt).toDateString() === todayStr
  ).length;

  function exportCsv() {
    const headers = ["Guest Name", "Visiting (Host)", "Date & Time"];
    const rows = filtered.map((g) => [
      `"${g.guestName.replace(/"/g, '""')}"`,
      `"${g.hostName.replace(/"/g, '""')}"`,
      `"${new Date(g.createdAt).toLocaleString()}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hoj_guest_register_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#111111] flex items-center gap-2">
            <UserCheck className="text-[#E04600]" /> Guest Register
          </h1>
          <p className="text-[#57534e] text-sm mt-1">
            Visitors who signed in at reception via <code>/book?mode=guest</code> or{" "}
            <code>/guest</code>. Today: <b>{todayCount}</b> · Total: <b>{guests.length}</b>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-[#f7f1ea] border border-[#ddd3c6] rounded-full p-1">
            <button
              type="button"
              onClick={() => setFilterMode("ALL")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                filterMode === "ALL" ? "bg-[#111111] text-white" : "text-[#57534e]"
              }`}
            >
              All ({guests.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("TODAY")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                filterMode === "TODAY" ? "bg-[#111111] text-white" : "text-[#57534e]"
              }`}
            >
              Today ({todayCount})
            </button>
          </div>

          {filtered.length > 0 && (
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#ddd3c6] text-[#111111] text-xs font-bold hover:bg-[#f7f1ea] transition"
            >
              <Download size={14} /> Export CSV
            </button>
          )}

          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#57534e]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guest or host"
              className="pl-9 pr-4 py-2.5 rounded-full border border-[#ddd3c6] bg-white text-sm w-full md:w-64"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#ddd3c6] rounded-2xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#f7f1ea] text-left text-xs uppercase tracking-wider text-[#57534e]">
            <tr>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Visiting (Host)</th>
              <th className="px-4 py-3">Date &amp; Time</th>
              <th className="px-4 py-3 w-12"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-[#57534e]">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-[#57534e]">No guests yet.</td></tr>
            ) : (
              filtered.map((g) => (
                <tr key={g.id} className="border-t border-[#ddd3c6]">
                  <td className="px-4 py-3 font-semibold text-[#1c1917]">{g.guestName}</td>
                  <td className="px-4 py-3">{g.hostName}</td>
                  <td className="px-4 py-3 text-[#57534e]">{new Date(g.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => remove(g.id)} className="text-red-600 hover:text-red-800" aria-label="Delete">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState, type ComponentType } from "react";
import { HandCoins, IndianRupee, Pencil, Plus, Search, Trash2, Wallet, X } from "lucide-react";
import { apiRequest, toPaise, toRupees } from "@/lib/client";
import { formatDate, formatINR } from "@/lib/format";

export type LedgerPayment = { id: string; amount: number; paidAt: string; note: string };

export type LedgerEntry = {
  id: string;
  name: string;
  mobile: string;
  items: string;
  totalAmount: number;
  notes: string;
  entryDate: string;
  doneAmount: number;
  dueAmount: number;
  payments: LedgerPayment[];
};

export type LedgerForm = {
  id?: string;
  name: string;
  mobile: string;
  items: string;
  totalAmount: string;
  nowAmount: string;
  date: string;
  notes: string;
};

export type LedgerLabels = {
  title: string;
  subtitle: string;
  addButton: string;
  addTitle: string;
  editTitle: string;
  name: string;
  namePlaceholder: string;
  mobile: string;
  items: string;
  itemsPlaceholder: string;
  total: string;
  date: string;
  now: string;
  nowPlaceholder: string;
  nowHint: string;
  notes: string;
  done: string;
  due: string;
  countLabel: string;
  statTotalLabel: string;
  statTotalNote: string;
  statDoneLabel: string;
  statDoneNote: string;
  statDueLabel: string;
  statDueNote: (doneAmount: number) => string;
  searchPlaceholder: string;
  emptyTitle: string;
  emptyText: string;
  paymentsTitle: string;
  payAmount: string;
  payDate: string;
  payButton: string;
  payButtonBusy: string;
  noPayments: string;
  deleteConfirm: (entry: LedgerEntry) => string;
  removePaymentConfirm: (payment: LedgerPayment) => string;
  /** Optional third stat card, such as "Received Today" for sales. */
  todayCard?: { label: string; note: string };
};

export type LedgerConfig = {
  endpoint: string;
  list: (json: unknown) => LedgerEntry[];
  item: (json: unknown) => LedgerEntry;
  payload: (form: LedgerForm, totalAmount: number, nowAmount: number) => Record<string, unknown>;
  labels: LedgerLabels;
  CountIcon: ComponentType<{ size?: number }>;
};

type LineItem = { id: string; name: string; qty: string; rate: string };

function istDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

const todayIST = () => istDate(new Date());

const emptyForm = (): LedgerForm => ({
  name: "",
  mobile: "",
  items: "",
  totalAmount: "",
  nowAmount: "",
  date: todayIST(),
  notes: "",
});

function newLine(): LineItem {
  return { id: crypto.randomUUID(), name: "", qty: "", rate: "" };
}

type LineJSON = { name: string; qty: number; rate: number; amount: number };

function parseLines(items: string): LineItem[] | null {
  try {
    const arr = JSON.parse(items);
    if (!Array.isArray(arr) || arr.length === 0) return null;
    return arr.map((x: LineJSON) => ({
      id: crypto.randomUUID(),
      name: String(x.name ?? ""),
      qty: x.qty != null ? String(x.qty) : "",
      rate: x.rate != null ? toRupees(Number(x.rate)) : "",
    }));
  } catch {
    return null;
  }
}

function formatItemsDisplay(items: string): string {
  try {
    const arr = JSON.parse(items) as LineJSON[];
    if (Array.isArray(arr) && arr.length > 0) {
      return arr
        .map((x) => `${x.name}: ${x.qty} × ${formatINR(x.rate)} = ${formatINR(x.amount)}`)
        .join("\n");
    }
  } catch {
    // fall through
  }
  return items;
}

function itemNames(items: string): string {
  try {
    const arr = JSON.parse(items) as LineJSON[];
    if (Array.isArray(arr)) return arr.map((x) => x.name).join(" ");
  } catch {
    // fall through
  }
  return items;
}

function lineAmount(line: LineItem): number {
  const q = Number(String(line.qty).replace(/,/g, "").trim());
  const r = toPaise(line.rate);
  if (!Number.isFinite(q) || q <= 0 || r <= 0) return 0;
  return Math.round(q * r);
}

export function LedgerManager({ config }: { config: LedgerConfig }) {
  const L = config.labels;
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<LedgerForm>(emptyForm());
  const [lines, setLines] = useState<LineItem[]>([newLine()]);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [payTarget, setPayTarget] = useState<LedgerEntry | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(todayIST);
  const [payNote, setPayNote] = useState("");
  const [payError, setPayError] = useState("");
  const [paySaving, setPaySaving] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<unknown>(config.endpoint)
      .then((data) => {
        if (active) setEntries(config.list(data));
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load the records.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // The endpoint is fixed for the life of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.endpoint]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const replaceEntry = (updated: LedgerEntry) => {
    setEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    setPayTarget(updated);
  };

  const openCreate = () => {
    setForm(emptyForm());
    setLines([newLine()]);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (entry: LedgerEntry) => {
    const parsed = parseLines(entry.items);
    if (parsed) {
      setLines(parsed);
    } else {
      setLines([{ id: crypto.randomUUID(), name: entry.items, qty: "1", rate: toRupees(entry.totalAmount) }]);
    }
    setForm({
      id: entry.id,
      name: entry.name,
      mobile: entry.mobile,
      items: entry.items,
      totalAmount: toRupees(entry.totalAmount),
      nowAmount: "",
      date: istDate(entry.entryDate),
      notes: entry.notes,
    });
    setFormError("");
    setModalOpen(true);
  };

  const openPay = (entry: LedgerEntry) => {
    setPayTarget(entry);
    setPayAmount(entry.dueAmount > 0 ? toRupees(entry.dueAmount) : "");
    setPayDate(todayIST());
    setPayNote("");
    setPayError("");
  };

  const update = (field: keyof LedgerForm, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const updateLine = (id: string, field: keyof Omit<LineItem, "id">, value: string) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, [field]: value } : l)));
  };

  const addLine = () => setLines((prev) => [...prev, newLine()]);
  const removeLine = (id: string) => setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));

  const grandTotal = useMemo(() => lines.reduce((sum, l) => sum + lineAmount(l), 0), [lines]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    const validLines = lines.filter((l) => l.name.trim().length > 0);
    if (validLines.length === 0) {
      setFormError("Add at least one item.");
      return;
    }
    for (const l of validLines) {
      if (Number(l.qty) <= 0 || toPaise(l.rate) <= 0) {
        setFormError("Enter a quantity and rate for each item.");
        return;
      }
    }
    const totalAmount = grandTotal;
    if (totalAmount <= 0) {
      setFormError("Enter the total amount.");
      return;
    }
    const nowAmount = form.nowAmount.trim() ? toPaise(form.nowAmount) : 0;
    if (!form.id && nowAmount > totalAmount) {
      setFormError(`${L.done} amount cannot be more than the total amount.`);
      return;
    }
    const itemsJson = JSON.stringify(
      validLines.map((l) => ({
        name: l.name.trim(),
        qty: Number(l.qty),
        rate: toPaise(l.rate),
        amount: lineAmount(l),
      })),
    );
    setSaving(true);
    try {
      const payload = config.payload({ ...form, items: itemsJson, totalAmount: toRupees(totalAmount) }, totalAmount, form.id ? 0 : nowAmount);
      const data = await apiRequest<unknown>(
        form.id ? `${config.endpoint}/${form.id}` : config.endpoint,
        { method: form.id ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      const saved = config.item(data);
      if (form.id) {
        setEntries((prev) => prev.map((e) => (e.id === saved.id ? saved : e)));
      } else {
        setEntries((prev) => [saved, ...prev]);
      }
      setNotice((data as { message?: string }).message || `${L.addTitle} saved.`);
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const removeEntry = async (entry: LedgerEntry) => {
    if (!window.confirm(L.deleteConfirm(entry))) return;
    setBusyId(entry.id);
    setError("");
    try {
      const data = await apiRequest<{ message?: string }>(`${config.endpoint}/${entry.id}`, { method: "DELETE" });
      setEntries((prev) => prev.filter((e) => e.id !== entry.id));
      setPayTarget(null);
      setNotice(data.message || "Deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.");
    } finally {
      setBusyId(null);
    }
  };

  const addPayment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!payTarget) return;
    setPayError("");
    const amount = toPaise(payAmount);
    if (amount <= 0) {
      setPayError("Enter the amount.");
      return;
    }
    setPaySaving(true);
    try {
      const data = await apiRequest<unknown>(`${config.endpoint}/${payTarget.id}/payments`, {
        method: "POST",
        body: JSON.stringify({ amount, date: payDate, note: payNote.trim() }),
      });
      replaceEntry(config.item(data));
      setPayAmount("");
      setPayNote("");
      setNotice((data as { message?: string }).message || "Saved.");
    } catch (err) {
      setPayError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setPaySaving(false);
    }
  };

  const removePayment = async (entry: LedgerEntry, payment: LedgerPayment) => {
    if (!window.confirm(L.removePaymentConfirm(payment))) return;
    setPayError("");
    try {
      const data = await apiRequest<unknown>(`${config.endpoint}/${entry.id}/payments/${payment.id}`, {
        method: "DELETE",
      });
      replaceEntry(config.item(data));
      setNotice((data as { message?: string }).message || "Removed.");
    } catch (err) {
      setPayError(err instanceof Error ? err.message : "Could not remove.");
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => `${e.name} ${e.mobile} ${itemNames(e.items)} ${e.notes}`.toLowerCase().includes(q));
  }, [entries, query]);

  const totals = useMemo(() => {
    const today = todayIST();
    let todayTotal = 0;
    for (const entry of entries) {
      for (const payment of entry.payments) {
        if (istDate(payment.paidAt) === today) todayTotal += payment.amount;
      }
    }
    return entries.reduce(
      (sum, e) => ({
        total: sum.total + e.totalAmount,
        done: sum.done + e.doneAmount,
        due: sum.due + e.dueAmount,
        todayTotal: sum.todayTotal,
      }),
      { total: 0, done: 0, due: 0, todayTotal },
    );
  }, [entries]);

  const filteredTotals = useMemo(() => {
    return filtered.reduce(
      (sum, e) => ({
        total: sum.total + e.totalAmount,
        done: sum.done + e.doneAmount,
        due: sum.due + e.dueAmount,
      }),
      { total: 0, done: 0, due: 0 },
    );
  }, [filtered]);

  const CountIcon = config.CountIcon;

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1>{L.title}</h1>
          <p>{L.subtitle}</p>
        </div>
        <button type="button" className="btn btn-gold btn-sm" onClick={openCreate}>
          <Plus size={15} /> {L.addButton}
        </button>
      </div>

      {notice ? <div className="form-success mb-4">{notice}</div> : null}
      {error ? <div className="form-error mb-4" role="alert">{error}</div> : null}

      <div className="stat-grid !mb-5">
        <div className="stat-card">
          <span className="stat-label"><CountIcon size={15} /> {L.countLabel}</span>
          <div className="stat-value">{entries.length}</div>
          <p className="stat-note">Total entries</p>
        </div>
        <div className="stat-card">
          <span className="stat-label"><IndianRupee size={15} /> {L.statTotalLabel}</span>
          <div className="stat-value">{formatINR(totals.total)}</div>
          <p className="stat-note">{L.statTotalNote}</p>
        </div>
        {L.todayCard ? (
          <div className="stat-card">
            <span className="stat-label"><Wallet size={15} /> {L.todayCard.label}</span>
            <div className="stat-value">{formatINR(totals.todayTotal)}</div>
            <p className="stat-note">{L.todayCard.note}</p>
          </div>
        ) : (
          <div className="stat-card">
            <span className="stat-label"><HandCoins size={15} /> {L.statDoneLabel}</span>
            <div className="stat-value">{formatINR(totals.done)}</div>
            <p className="stat-note">{L.statDoneNote}</p>
          </div>
        )}
        <div className="stat-card gold">
          <span className="stat-label"><IndianRupee size={15} /> {L.statDueLabel}</span>
          <div className="stat-value">{formatINR(totals.due)}</div>
          <p className="stat-note">{L.statDueNote(totals.done)}</p>
        </div>
      </div>

      <div className="admin-card">
        <div className="mb-4">
          <div className="relative max-w-md">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-royal/70" />
            <input
              className="input !pl-10"
              placeholder={L.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={L.searchPlaceholder}
            />
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-ivory/50">Loading...</p>
        ) : filtered.length === 0 ? (
          <div className="empty-state !py-10">
            <h3>{entries.length === 0 ? L.emptyTitle : "No matching records"}</h3>
            <p>{entries.length === 0 ? L.emptyText : "Try a different search."}</p>
            {entries.length === 0 ? (
              <button type="button" className="btn btn-gold btn-sm" onClick={openCreate}>
                <Plus size={15} /> {L.addButton}
              </button>
            ) : null}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table !min-w-[900px]">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>{L.name}</th>
                  <th>{L.items}</th>
                  <th>Total</th>
                  <th>{L.done}</th>
                  <th>{L.due}</th>
                  <th className="!text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => (
                  <tr key={entry.id}>
                    <td className="whitespace-nowrap text-xs text-ivory/60">{formatDate(entry.entryDate)}</td>
                    <td>
                      <div className="font-medium text-cream">{entry.name}</div>
                      {entry.mobile ? <div className="text-xs text-ivory/45">{entry.mobile}</div> : null}
                    </td>
                    <td className="max-w-xs">
                      <div className="text-ivory/80 whitespace-pre-line text-xs">{formatItemsDisplay(entry.items)}</div>
                      {entry.notes ? <div className="text-xs text-ivory/45 mt-1">{entry.notes}</div> : null}
                    </td>
                    <td className="whitespace-nowrap font-semibold text-premium">{formatINR(entry.totalAmount)}</td>
                    <td className="whitespace-nowrap text-ivory/80">{formatINR(entry.doneAmount)}</td>
                    <td className="whitespace-nowrap">
                      <span className={`badge ${entry.dueAmount > 0 ? "badge-amber" : "badge-green"}`}>
                        {entry.dueAmount > 0 ? formatINR(entry.dueAmount) : L.done}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          className="icon-btn !h-8 !w-8"
                          title={L.paymentsTitle}
                          aria-label={`${L.paymentsTitle}: ${entry.name}`}
                          onClick={() => openPay(entry)}
                        >
                          <HandCoins size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn !h-8 !w-8"
                          title={L.editTitle}
                          aria-label={`${L.editTitle}: ${entry.name}`}
                          onClick={() => openEdit(entry)}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn !h-8 !w-8 !text-[#ffadad]"
                          title="Delete"
                          aria-label={`Delete: ${entry.name}`}
                          onClick={() => removeEntry(entry)}
                          disabled={busyId === entry.id}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              {filtered.length > 0 ? (
                <tfoot>
                  <tr className="font-semibold">
                    <td colSpan={3} className="text-ivory/70">Grand total ({filtered.length} entries)</td>
                    <td className="whitespace-nowrap text-premium">{formatINR(filteredTotals.total)}</td>
                    <td className="whitespace-nowrap text-ivory/80">{formatINR(filteredTotals.done)}</td>
                    <td className="whitespace-nowrap">{formatINR(filteredTotals.due)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              ) : null}
            </table>
          </div>
        )}
      </div>

      {modalOpen ? (
        <div className="admin-modal-backdrop" role="presentation" onClick={() => setModalOpen(false)}>
          <div className="admin-modal" role="dialog" aria-modal="true" aria-label={form.id ? L.editTitle : L.addTitle} onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="!m-0 font-playfair text-xl text-cream">{form.id ? L.editTitle : L.addTitle}</h2>
              <button type="button" className="icon-btn !h-9 !w-9" aria-label="Close" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={save} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="ledger-name">{L.name} *</label>
                  <input id="ledger-name" className="input" value={form.name} onChange={(e) => update("name", e.target.value)} required maxLength={120} placeholder={L.namePlaceholder} />
                </div>
                <div>
                  <label className="label" htmlFor="ledger-mobile">{L.mobile}</label>
                  <input id="ledger-mobile" className="input" value={form.mobile} onChange={(e) => update("mobile", e.target.value)} maxLength={20} inputMode="tel" placeholder="Optional" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">{L.items} *</label>
                  <div className="space-y-2">
                    <div className="grid grid-cols-12 gap-2 text-xs text-ivory/50">
                      <div className="col-span-5">Item</div>
                      <div className="col-span-2">Qty</div>
                      <div className="col-span-2">Rate (₹)</div>
                      <div className="col-span-2 text-right">Amount</div>
                      <div className="col-span-1"></div>
                    </div>
                    {lines.map((line) => (
                      <div key={line.id} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          className="input col-span-5"
                          value={line.name}
                          onChange={(e) => updateLine(line.id, "name", e.target.value)}
                          maxLength={120}
                          placeholder={L.itemsPlaceholder.split(",")[0]}
                        />
                        <input
                          className="input col-span-2"
                          value={line.qty}
                          onChange={(e) => updateLine(line.id, "qty", e.target.value)}
                          inputMode="decimal"
                          placeholder="2"
                        />
                        <input
                          className="input col-span-2"
                          value={line.rate}
                          onChange={(e) => updateLine(line.id, "rate", e.target.value)}
                          inputMode="decimal"
                          placeholder="1000"
                        />
                        <div className="col-span-2 text-right text-sm font-medium text-premium">{formatINR(lineAmount(line))}</div>
                        <button
                          type="button"
                          className="icon-btn !h-8 !w-8 !text-[#ffadad] col-span-1"
                          title="Remove item"
                          aria-label="Remove item"
                          onClick={() => removeLine(line.id)}
                          disabled={lines.length <= 1}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                    <button type="button" className="btn btn-ghost btn-sm" onClick={addLine}>
                      <Plus size={14} /> Add item
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-end gap-3 rounded-xl border border-royal/20 bg-royal/5 px-4 py-2.5">
                    <span className="text-sm text-ivory/70">Grand Total</span>
                    <span className="text-lg font-semibold text-premium">{formatINR(grandTotal)}</span>
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="ledger-date">{L.date} *</label>
                  <input id="ledger-date" type="date" className="input" value={form.date} onChange={(e) => update("date", e.target.value)} required />
                </div>
                {!form.id ? (
                  <div>
                    <label className="label" htmlFor="ledger-now">{L.now}</label>
                    <input id="ledger-now" className="input" value={form.nowAmount} onChange={(e) => update("nowAmount", e.target.value)} inputMode="decimal" placeholder={L.nowPlaceholder} />
                    <p className="mt-1 text-xs text-ivory/40">{L.nowHint}</p>
                  </div>
                ) : null}
                <div className={form.id ? "sm:col-span-2" : ""}>
                  <label className="label" htmlFor="ledger-notes">{L.notes}</label>
                  <input id="ledger-notes" className="input" value={form.notes} onChange={(e) => update("notes", e.target.value)} maxLength={500} placeholder="Optional" />
                </div>
              </div>
              {formError ? <div className="form-error" role="alert">{formError}</div> : null}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold btn-sm" disabled={saving}>
                  {saving ? "Saving..." : form.id ? "Save Changes" : L.addButton}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {payTarget ? (
        <div className="admin-modal-backdrop" role="presentation" onClick={() => setPayTarget(null)}>
          <div className="admin-modal" role="dialog" aria-modal="true" aria-label={L.paymentsTitle} onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="!m-0 font-playfair text-xl text-cream">{L.paymentsTitle}</h2>
              <button type="button" className="icon-btn !h-9 !w-9" aria-label="Close" onClick={() => setPayTarget(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="mb-4 rounded-xl border border-royal/20 bg-royal/5 px-4 py-3 text-sm text-ivory/80">
              <div className="font-medium text-cream">{payTarget.name}</div>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
                <span>Total: <strong className="text-premium">{formatINR(payTarget.totalAmount)}</strong></span>
                <span>{L.done}: <strong className="text-ivory">{formatINR(payTarget.doneAmount)}</strong></span>
                <span>{L.due}: <strong className={payTarget.dueAmount > 0 ? "text-[#ffcf7a]" : "text-[#9fe3b0]"}>{formatINR(payTarget.dueAmount)}</strong></span>
              </div>
              <div className="mt-3 whitespace-pre-line text-xs text-ivory/70">{formatItemsDisplay(payTarget.items)}</div>
            </div>

            {payTarget.payments.length > 0 ? (
              <div className="mb-4 max-h-52 space-y-2 overflow-y-auto">
                {payTarget.payments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between gap-3 rounded-xl border border-royal/15 px-4 py-2.5 text-sm">
                    <div>
                      <div className="font-medium text-cream">{formatINR(payment.amount)}</div>
                      <div className="text-xs text-ivory/50">
                        {formatDate(payment.paidAt)}
                        {payment.note ? ` · ${payment.note}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn !h-8 !w-8 !text-[#ffadad]"
                      title="Remove"
                      aria-label={`Remove ${formatINR(payment.amount)}`}
                      onClick={() => void removePayment(payTarget, payment)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mb-4 text-sm text-ivory/50">{L.noPayments}</p>
            )}

            {payTarget.dueAmount > 0 ? (
              <form onSubmit={addPayment} className="space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="pay-amount">{L.payAmount} *</label>
                    <input id="pay-amount" className="input" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} required inputMode="decimal" />
                  </div>
                  <div>
                    <label className="label" htmlFor="pay-date">{L.payDate} *</label>
                    <input id="pay-date" type="date" className="input" value={payDate} onChange={(e) => setPayDate(e.target.value)} required />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="pay-note">Note</label>
                    <input id="pay-note" className="input" value={payNote} onChange={(e) => setPayNote(e.target.value)} maxLength={300} placeholder="Optional, e.g. cash or UPI" />
                  </div>
                </div>
                {payError ? <div className="form-error" role="alert">{payError}</div> : null}
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPayTarget(null)}>
                    Close
                  </button>
                  <button type="submit" className="btn btn-gold btn-sm" disabled={paySaving}>
                    {paySaving ? L.payButtonBusy : L.payButton}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                {payError ? <div className="form-error" role="alert">{payError}</div> : null}
                <div className="flex justify-end">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPayTarget(null)}>
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

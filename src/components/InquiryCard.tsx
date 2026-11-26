"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, CheckCircle2, MessageSquareText, Send, X } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";

interface InquiryCardProps {
  services: string[];
  locale: Locale;
  labels: Dictionary["inquiry"];
  closeLabel: string;
}

const inputCls =
  "w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-colors focus:border-sky-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900";
const labelCls = "mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400";

/**
 * Telegram ishlatmaydigan mijozlar uchun qisqa so'rov kartasi va modali.
 */
export default function InquiryCard({ services, locale, labels, closeLabel }: InquiryCardProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [service, setService] = useState(services[0] ?? "");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleOpen = () => {
    setError(null);
    setSent(false);
    setService((prev) =>
      services.includes(prev) || prev === labels.serviceOther ? prev : (services[0] ?? labels.serviceOther),
    );
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          contact: contact.trim(),
          service: service.trim(),
          message: message.trim(),
          locale,
          website,
        }),
      });
      if (!res.ok) {
        setError(labels.errorMsg);
        return;
      }
      setSent(true);
      setName("");
      setContact("");
      setMessage("");
    } catch {
      setError(labels.errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="group flex w-full items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-border-hover hover:bg-card-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 animate-fade-up"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <MessageSquareText className="size-5" aria-hidden="true" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{labels.cardTitle}</span>
          <span className="mt-0.5 block text-sm leading-snug text-muted">{labels.cardSubtitle}</span>
        </span>

        <ArrowUpRight
          aria-hidden="true"
          className="size-5 shrink-0 text-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
        />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-title"
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={closeLabel}
              className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <X className="size-4" />
            </button>

            {sent ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="size-6" />
                </div>
                <h2 id="inquiry-title" className="mt-4 text-lg font-semibold">
                  {labels.successTitle}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {labels.successDesc}
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-zinc-900 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  {closeLabel}
                </button>
              </div>
            ) : (
              <>
                <h2 id="inquiry-title" className="text-lg font-semibold">
                  {labels.modalTitle}
                </h2>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  {labels.modalSubtitle}
                </p>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  {/* Spam botlar uchun yashirin maydon */}
                  <input
                    type="text"
                    name="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />

                  <div>
                    <label htmlFor="inq-name" className={labelCls}>
                      {labels.nameLabel} *
                    </label>
                    <input
                      id="inq-name"
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={labels.namePlaceholder}
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label htmlFor="inq-contact" className={labelCls}>
                      {labels.contactLabel} *
                    </label>
                    <input
                      id="inq-contact"
                      required
                      minLength={3}
                      maxLength={120}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder={labels.contactPlaceholder}
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label htmlFor="inq-service" className={labelCls}>
                      {labels.serviceLabel}
                    </label>
                    <select
                      id="inq-service"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className={inputCls}
                    >
                      {services.map((srv) => (
                        <option key={srv} value={srv}>
                          {srv}
                        </option>
                      ))}
                      <option value={labels.serviceOther}>{labels.serviceOther}</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="inq-message" className={labelCls}>
                      {labels.messageLabel} *
                    </label>
                    <textarea
                      id="inq-message"
                      required
                      minLength={3}
                      maxLength={1500}
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={labels.messagePlaceholder}
                      className={inputCls}
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-500">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 text-sm font-semibold text-white transition hover:bg-sky-700 active:scale-[0.99] disabled:opacity-50"
                  >
                    <Send className="size-4" aria-hidden="true" />
                    {submitting ? labels.submittingBtn : labels.submitBtn}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import { useTransition } from "react";
import { Check, Inbox, MailOpen, Trash2 } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import type { Database, InquiryItem } from "@/lib/types";
import { deleteInquiryAction, markInquiryReadAction } from "@/app/admin/actions";

interface InquiriesManagerProps {
  items: InquiryItem[];
  dict: Dictionary["admin"];
  onSaved: (db: Database, msg: string) => void;
  onError: (msg: string) => void;
}

export default function InquiriesManager({
  items,
  dict,
  onSaved,
  onError,
}: InquiriesManagerProps) {
  const [pending, startTransition] = useTransition();
  const t = dict.inquiries;

  const toggleRead = (item: InquiryItem) => {
    startTransition(async () => {
      const res = await markInquiryReadAction(item.id, !item.read);
      if (res.ok && res.db) {
        onSaved(res.db, !item.read ? t.markRead : t.markUnread);
      } else {
        onError(res.error ?? dict.errors.saveFailed);
      }
    });
  };

  const remove = (item: InquiryItem) => {
    if (!window.confirm(`"${item.name}" ${t.confirmDelete}`)) return;
    startTransition(async () => {
      const res = await deleteInquiryAction(item.id);
      if (res.ok && res.db) {
        onSaved(res.db, t.deletedMsg);
      } else {
        onError(res.error ?? dict.errors.deleteFailed);
      }
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold">{t.title}</h2>
        <p className="mt-0.5 text-xs text-muted">{t.subtitle}</p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
          <Inbox className="mx-auto size-8 text-muted/60" aria-hidden="true" />
          <p className="mt-3 text-sm text-muted">{t.empty}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const dateStr = new Date(item.createdAt).toLocaleString();
            return (
              <div
                key={item.id}
                className={`rounded-2xl border bg-card p-5 transition-colors ${
                  item.read ? "border-border" : "border-sky-500/40 bg-sky-500/[0.03]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold">{item.name}</span>
                      {!item.read && (
                        <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-600 dark:text-sky-400">
                          {t.unreadBadge}
                        </span>
                      )}
                      {item.service && (
                        <span className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted">
                          {item.service}
                        </span>
                      )}
                      <span className="rounded-md border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted uppercase">
                        {item.locale}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-sky-600 dark:text-sky-400">
                      {item.contact}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">{dateStr}</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => toggleRead(item)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-muted transition hover:border-border-hover hover:text-foreground disabled:opacity-50"
                    >
                      {item.read ? (
                        <MailOpen className="size-3.5" aria-hidden="true" />
                      ) : (
                        <Check className="size-3.5" aria-hidden="true" />
                      )}
                      {item.read ? t.markUnread : t.markRead}
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => remove(item)}
                      title={dict.actions.delete}
                      className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted transition hover:border-red-500/40 hover:text-red-500 disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap rounded-xl border border-border/70 bg-background/60 p-3.5 text-sm leading-relaxed text-foreground/90">
                  {item.message}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

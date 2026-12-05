"use client";

import { createContext, useActionState, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { sendContactMessage } from "@/app/actions/contact";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { CONTACT_LIMITS, parseContact, type ContactField, type ContactResult } from "@/lib/contact";

/* ------------------------------------------------------------------ */
/* Open the dialog from anywhere: const { openContact } = useContact() */
/* ------------------------------------------------------------------ */

const ContactContext = createContext<{ openContact: () => void } | null>(null);

export function useContact() {
  const ctx = useContext(ContactContext);
  if (!ctx) throw new Error("useContact must be used inside <ContactProvider>");
  return ctx;
}

export function ContactProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openContact = useCallback(() => setOpen(true), []);
  return (
    <ContactContext.Provider value={{ openContact }}>
      {children}
      <ContactDialog open={open} onClose={() => setOpen(false)} />
    </ContactContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Cloudflare Turnstile (loaded only when the dialog first opens)      */
/* ------------------------------------------------------------------ */

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let scriptPromise: Promise<void> | null = null;
function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null; // allow a retry next time the dialog opens
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/* ------------------------------------------------------------------ */
/* The dialog                                                          */
/* ------------------------------------------------------------------ */

function ContactDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, locale, dir } = useLanguage();
  const f = t.contact.form;
  const { lock } = useSmoothScroll();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const widgetBox = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [state, formAction, pending] = useActionState<ContactResult | null, FormData>(sendContactMessage, null);
  const [clientErrors, setClientErrors] = useState<ContactField[]>([]);
  const [sentAt, setSentAt] = useState<ContactResult | null>(null); // which result the visitor dismissed
  const ids = useId();

  // open / close the native <dialog> (it brings focus trapping, Esc and the top layer for free)
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      lock(true);
    } else if (!open && d.open) {
      d.close();
    }
  }, [open, lock]);

  const showSuccess = state?.ok === true && sentAt !== state;

  // The bot check lives while the form is on screen. Closing the dialog (or the success
  // screen) removes it, and the next form gets a fresh widget, so no token goes stale.
  useEffect(() => {
    if (!open || showSuccess || !SITE_KEY) return;
    let cancelled = false;
    loadTurnstile()
      .then(() => {
        if (cancelled || !widgetBox.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(widgetBox.current, {
          sitekey: SITE_KEY,
          theme: "dark",
          size: "flexible",
          language: locale,
        });
      })
      .catch((e) => console.error(e));
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [open, showSuccess, locale]);

  // tokens are single-use: after an error answer, get a fresh one for the retry
  useEffect(() => {
    if (state && !state.ok && widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
  }, [state]);
  const serverFields = state && !state.ok && state.error === "invalid" ? state.fields : [];
  const fieldErrors = new Set<ContactField>([...clientErrors, ...serverFields]);
  const formError = state && !state.ok && state.error !== "invalid" ? f.errors[state.error] : null;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const fd = new FormData(e.currentTarget);
    const check = parseContact({ name: fd.get("name"), email: fd.get("email"), message: fd.get("message"), locale });
    if (!check.ok) {
      e.preventDefault(); // stops the action: nothing is sent
      setClientErrors(check.fields);
      e.currentTarget.querySelector<HTMLElement>(`[name="${check.fields[0]}"]`)?.focus();
      return;
    }
    setClientErrors([]);
  };

  const field = (name: ContactField, label: string, input: ReactNode) => {
    const errId = `${ids}-${name}-err`;
    return (
      <div>
        <label htmlFor={`${ids}-${name}`} className="mb-1.5 block text-sm font-semibold text-vanilla/85">
          {label}
        </label>
        {input}
        {fieldErrors.has(name) && (
          <p id={errId} className="mt-1.5 text-[0.8rem] text-[#ffb4a2]">
            {f.errors[name]}
          </p>
        )}
      </div>
    );
  };
  const inputClass =
    "w-full rounded-xl border border-vanilla/15 bg-navy/60 px-4 py-3 text-vanilla placeholder:text-vanilla/35 outline-none transition-colors focus:border-gold aria-[invalid=true]:border-[#ffb4a2]";
  const aria = (name: ContactField) => ({
    id: `${ids}-${name}`,
    name,
    "aria-invalid": fieldErrors.has(name),
    "aria-describedby": fieldErrors.has(name) ? `${ids}-${name}-err` : undefined,
    onInput: () => clientErrors.includes(name) && setClientErrors((l) => l.filter((x) => x !== name)),
  });

  return (
    <dialog
      ref={dialogRef}
      dir={dir}
      aria-labelledby={`${ids}-title`}
      onClose={() => {
        lock(false);
        if (state?.ok) setSentAt(state); // reopening starts with a fresh form
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()} // click on the backdrop
      className="m-auto w-[min(34rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[1.75rem] border border-vanilla/10 bg-midnight p-0 text-vanilla shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] backdrop:bg-midnight/70 backdrop:backdrop-blur-sm"
    >
      <div className="relative p-6 sm:p-8">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label={f.close}
          className="absolute end-4 top-4 grid size-10 place-items-center rounded-full text-vanilla/60 transition-colors hover:bg-navy hover:text-vanilla"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>

        {showSuccess ? (
          <div className="py-6 text-center" role="status">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-gold text-midnight">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                <path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h2 id={`${ids}-title`} className="mt-5 text-2xl font-extrabold tracking-tight">
              {f.successTitle}
            </h2>
            <p className="mt-2 text-vanilla/70">{f.successBody}</p>
            <button type="button" onClick={() => setSentAt(state)} className="mt-6 text-sm font-semibold text-gold underline-offset-4 hover:underline">
              {f.sendAnother}
            </button>
          </div>
        ) : (
          <>
            <p className="eyebrow text-gold">{t.contact.eyebrow}</p>
            <h2 id={`${ids}-title`} className="mt-3 pe-10 text-2xl font-extrabold tracking-tight sm:text-[1.7rem]">
              {f.title}
            </h2>
            <p className="mt-2 text-vanilla/70">{f.intro}</p>

            <form action={formAction} onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
              <input type="hidden" name="locale" value={locale} />
              {/* honeypot: hidden from people and screen readers, irresistible to bots */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  Website
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              {field(
                "name",
                f.name,
                <input {...aria("name")} type="text" autoComplete="name" required maxLength={CONTACT_LIMITS.name.max} className={inputClass} />,
              )}
              {field(
                "email",
                f.email,
                <input {...aria("email")} type="email" autoComplete="email" dir="ltr" required maxLength={CONTACT_LIMITS.email.max} className={`${inputClass} rtl:text-right`} />,
              )}
              {field(
                "message",
                f.message,
                <textarea {...aria("message")} rows={5} required maxLength={CONTACT_LIMITS.message.max} className={`${inputClass} resize-y`} />,
              )}

              {SITE_KEY && <div ref={widgetBox} className="min-h-[65px]" />}

              {formError && (
                <p role="alert" className="rounded-xl bg-[#ffb4a2]/10 px-4 py-3 text-sm text-[#ffb4a2]">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={pending}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold font-bold text-midnight transition-opacity disabled:opacity-60"
              >
                {pending ? f.sending : f.send}
                {!pending && (
                  <svg viewBox="0 0 24 24" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                    <path d="M5 12h14m-6-6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>

              <p className="text-center text-xs text-vanilla/55">
                {f.privacy} {f.orEmail}{" "}
                <a href={`mailto:${t.contact.email}`} className="font-semibold text-vanilla/80 underline underline-offset-2" dir="ltr">
                  {t.contact.email}
                </a>
              </p>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}

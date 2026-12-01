"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  bookingSchema,
  collectErrors,
  hasReference,
  photoMaxBytes,
  serviceValues,
  timeValues,
  todayInChad,
  type ServiceValue,
} from "@/lib/booking/schema";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type StyleOption = { id: string; caption: Record<Locale, string>; service: ServiceValue };
type Props = { lang: Locale; dict: Dictionary; styles: StyleOption[] };
type Values = {
  fullName: string;
  phone: string;
  email: string;
  language: string;
  service: string;
  hairstyle: string;
  preferences: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
};
type Errors = Partial<Record<keyof Values | "photo", string>>;

const fieldOrder: (keyof Values | "photo")[] = [
  "fullName", "phone", "preferredDate", "photo", "notes", "email", "language", "service", "preferences", "preferredTime", "hairstyle",
];
const extraFields = ["email", "language", "service", "preferences", "preferredTime"];

const inputClass =
  "h-12 w-full rounded-sm border bg-white px-4 text-base text-espresso placeholder:text-mocha/60 focus:outline-none focus:ring-2 focus:ring-champagne";
const areaClass =
  "w-full rounded-sm border bg-white px-4 py-3 text-base text-espresso placeholder:text-mocha/60 focus:outline-none focus:ring-2 focus:ring-champagne";

async function shrinkImage(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size <= 1_500_000) {
      bmp.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    return blob ? new File([blob], "reference.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

function Field({ id, label, hint, error, star, children }: { id: string; label: string; hint?: string; error?: string; star?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={`f-${id}`} className="block text-sm font-semibold text-espresso">{label}{star}</label>
      {hint && <p id={`h-${id}`} className="mt-1 text-sm text-mocha">{hint}</p>}
      <div className="mt-2">{children}</div>
      {error && <p id={`e-${id}`} className="mt-2 text-sm font-medium text-red-800">{error}</p>}
    </div>
  );
}

export default function BookingForm({ lang, dict, styles }: Props) {
  const t = dict.booking;
  const [values, setValues] = useState<Values>({
    fullName: "", phone: "", email: "", language: lang, service: "", hairstyle: "",
    preferences: "", preferredDate: "", preferredTime: "", notes: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<{ reference: string; photoFailed: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);
  const [extraOpen, setExtraOpen] = useState(false);

  // Arriving from "I want this style" or a service page pre-fills the form.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const styleId = params.get("style");
    const serviceParam = params.get("service");
    const style = styles.find((s) => s.id === styleId);
    setValues((v) => ({
      ...v,
      ...(style ? { hairstyle: style.caption[lang], service: style.service } : {}),
      ...(!style && serviceParam && (serviceValues as readonly string[]).includes(serviceParam) ? { service: serviceParam } : {}),
    }));
  }, [styles, lang]);

  useEffect(() => {
    if (done) successRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [done]);

  useEffect(() => {
    if (!photo) return setPreview(null);
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const set = (key: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const message = (code?: string) =>
    code ? ((t.errors as Record<string, string>)[code] ?? t.errors.server) : undefined;

  const focusFirst = (errs: Errors) => {
    const first = fieldOrder.find((k) => errs[k]);
    if (!first) return;
    if (extraFields.includes(first)) setExtraOpen(true);
    // wait one frame so a folded section can open before the field is focused
    requestAnimationFrame(() => document.getElementById(`f-${first}`)?.focus());
  };

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErrors((er) => ({ ...er, photo: undefined }));
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrors((er) => ({ ...er, photo: "photo_type" }));
      return;
    }
    const ready = await shrinkImage(file);
    if (ready.size > photoMaxBytes) {
      setErrors((er) => ({ ...er, photo: "photo_large" }));
      return;
    }
    setPhoto(ready);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    const parsed = bookingSchema.safeParse(values);
    if (!parsed.success) {
      const errs = collectErrors(parsed.error) as Errors;
      setErrors(errs);
      focusFirst(errs);
      return;
    }
    if (!hasReference(parsed.data, photo !== null)) {
      const errs: Errors = { notes: "need_reference" };
      setErrors(errs);
      focusFirst(errs);
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(values).forEach(([k, v]) => fd.append(k, v));
      fd.append("website", (e.currentTarget.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "");
      if (photo) fd.append("photo", photo);
      const res = await fetch("/api/bookings", { method: "POST", body: fd });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) {
        setDone({ reference: json.reference, photoFailed: json.photo === "failed" });
      } else if (res.status === 422 && json?.errors) {
        setErrors(json.errors);
        focusFirst(json.errors);
      } else {
        setServerError(res.status === 429 ? "rate_limited" : "server");
      }
    } catch {
      setServerError("server");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div ref={successRef} className="scroll-mt-24 rounded-sm border border-champagne bg-white px-6 py-10 text-center sm:px-10">
        <p className="font-serif text-4xl text-champagne" aria-hidden="true">✓</p>
        <h2 className="mt-3 font-serif text-3xl text-espresso">{t.success.title}</h2>
        <p className="mx-auto mt-4 max-w-md text-mocha">{t.success.text}</p>
        <p className="mt-8 text-xs font-medium uppercase tracking-[0.25em] text-mocha">{t.success.referenceLabel}</p>
        <p className="mt-2 font-serif text-4xl tracking-wider text-espresso" data-testid="reference">{done.reference}</p>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(done.reference);
              setCopied(true);
            } catch {}
          }}
          className="mt-3 h-10 rounded-full border border-espresso px-5 text-sm font-semibold text-espresso hover:bg-espresso hover:text-ivory"
        >
          {copied ? t.success.copied : t.success.copy}
        </button>
        <p className="mx-auto mt-4 max-w-sm text-sm text-mocha">{t.success.keep}</p>
        {done.photoFailed && <p role="alert" className="mx-auto mt-4 max-w-sm text-sm text-red-800">{t.errors.photo_failed}</p>}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={`/${lang}/booking-status?ref=${done.reference}`}
            className="inline-flex h-12 items-center justify-center rounded-full bg-espresso px-7 font-semibold text-ivory hover:bg-chocolate"
          >
            {t.success.track}
          </Link>
          <button
            type="button"
            onClick={() => {
              setDone(null);
              setPhoto(null);
              setCopied(false);
              setValues((v) => ({ ...v, hairstyle: "", preferences: "", notes: "", preferredDate: "", preferredTime: "" }));
            }}
            className="inline-flex h-12 items-center justify-center rounded-full border border-espresso px-7 font-semibold text-espresso hover:bg-espresso hover:text-ivory"
          >
            {t.success.another}
          </button>
        </div>
      </div>
    );
  }

  const border = (k: keyof Errors) => (errors[k] ? "border-red-700" : "border-espresso/30 focus:border-espresso");
  const hasErrors = Object.values(errors).some(Boolean);
  const aria = (k: keyof Errors, hint?: boolean) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": [hint ? `h-${k}` : "", errors[k] ? `e-${k}` : ""].filter(Boolean).join(" ") || undefined,
  });
  const star = <span aria-hidden="true" className="text-red-800"> *</span>;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-10">
      {hasErrors && (
        <p role="alert" className="rounded-sm border border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
          {t.errorSummary}
        </p>
      )}

      <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <fieldset className="space-y-6">
        <legend className="font-serif text-2xl text-espresso">{t.sections.main}</legend>
        <p className="text-sm text-mocha">{t.required}</p>

        <Field id="fullName" label={t.fields.fullName} star={star} error={message(errors.fullName)}>
          <input id="f-fullName" value={values.fullName} onChange={set("fullName")} autoComplete="name" className={`${inputClass} ${border("fullName")}`} {...aria("fullName")} />
        </Field>
        <Field id="phone" label={t.fields.phone} star={star} hint={t.fields.phoneHint} error={message(errors.phone)}>
          <input id="f-phone" type="tel" inputMode="tel" value={values.phone} onChange={set("phone")} autoComplete="tel" placeholder="+235 …" className={`${inputClass} ${border("phone")}`} {...aria("phone", true)} />
        </Field>
        <Field id="preferredDate" label={t.fields.date} star={star} error={message(errors.preferredDate)}>
          <input id="f-preferredDate" type="date" min={todayInChad()} value={values.preferredDate} onChange={set("preferredDate")} className={`${inputClass} ${border("preferredDate")}`} {...aria("preferredDate")} />
        </Field>

        <div className="rounded-sm border border-champagne/70 bg-white/70 p-5">
          <p className="text-sm font-semibold text-espresso">{t.styleRule}{star}</p>

          {values.hairstyle && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-sm bg-sand px-4 py-3">
              <p className="text-sm text-espresso">
                <span className="block text-xs uppercase tracking-[0.2em] text-mocha">{t.fields.chosenStyle}</span>
                {values.hairstyle}
              </p>
              <button type="button" onClick={() => setValues((v) => ({ ...v, hairstyle: "" }))} className="shrink-0 text-sm font-semibold text-chocolate underline underline-offset-4">
                {t.fields.chosenRemove}
              </button>
            </div>
          )}

          <div className="mt-5">
            <Field id="photo" label={t.fields.photo} hint={t.fields.photoHint} error={message(errors.photo)}>
              {preview ? (
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview} alt="" className="h-24 w-24 rounded-sm object-cover ring-1 ring-champagne" />
                  <button type="button" onClick={() => setPhoto(null)} className="h-11 rounded-full border border-espresso px-5 text-sm font-semibold text-espresso hover:bg-espresso hover:text-ivory">
                    {t.fields.photoRemove}
                  </button>
                </div>
              ) : (
                <input id="f-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={onPhoto} className="block w-full text-sm text-mocha file:mr-4 file:h-11 file:rounded-full file:border-0 file:bg-sand file:px-5 file:font-semibold file:text-espresso" {...aria("photo", true)} />
              )}
            </Field>
          </div>

          <div className="mt-5">
            <Field id="notes" label={t.fields.details} hint={t.fields.detailsHint} error={message(errors.notes)}>
              <textarea id="f-notes" rows={3} value={values.notes} onChange={set("notes")} className={`${areaClass} ${border("notes")}`} {...aria("notes", true)} />
            </Field>
          </div>
        </div>
      </fieldset>

      <details open={extraOpen} onToggle={(e) => setExtraOpen(e.currentTarget.open)} className="group rounded-sm border border-champagne/70 bg-white/70">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3">
          <span>
            <span className="block font-serif text-xl text-espresso">{t.sections.extra}</span>
            <span className="block text-sm text-mocha">{t.extraHint}</span>
          </span>
          <span aria-hidden="true" className="text-2xl text-champagne transition group-open:rotate-45">+</span>
        </summary>
        <div className="space-y-6 border-t border-champagne/40 px-5 py-6">
          <Field id="service" label={t.fields.service} error={message(errors.service)}>
            <select id="f-service" value={values.service} onChange={set("service")} className={`${inputClass} ${border("service")}`} {...aria("service")}>
              <option value="">{t.fields.servicePlaceholder}</option>
              {serviceValues.filter((s) => s !== "other").map((s) => (
                <option key={s} value={s}>{dict.services.items[s as Exclude<ServiceValue, "other">].name}</option>
              ))}
              <option value="other">{t.fields.serviceOther}</option>
            </select>
          </Field>
          <Field id="preferredTime" label={t.fields.time} error={message(errors.preferredTime)}>
            <select id="f-preferredTime" value={values.preferredTime} onChange={set("preferredTime")} className={`${inputClass} ${border("preferredTime")}`} {...aria("preferredTime")}>
              <option value="">{t.fields.timePlaceholder}</option>
              {timeValues.map((v) => (
                <option key={v} value={v}>{t.times[v]}</option>
              ))}
            </select>
          </Field>
          <Field id="preferences" label={t.fields.preferences} hint={t.fields.preferencesHint} error={message(errors.preferences)}>
            <textarea id="f-preferences" rows={3} value={values.preferences} onChange={set("preferences")} className={`${areaClass} ${border("preferences")}`} {...aria("preferences", true)} />
          </Field>
          <Field id="email" label={t.fields.email} error={message(errors.email)}>
            <input id="f-email" type="email" inputMode="email" value={values.email} onChange={set("email")} autoComplete="email" className={`${inputClass} ${border("email")}`} {...aria("email")} />
          </Field>
          <Field id="language" label={t.fields.language} error={message(errors.language)}>
            <select id="f-language" value={values.language} onChange={set("language")} className={`${inputClass} ${border("language")}`} {...aria("language")}>
              <option value="fr">{t.languages.fr}</option>
              <option value="en">{t.languages.en}</option>
            </select>
          </Field>
        </div>
      </details>

      <div>
        <p className="text-sm text-mocha">{t.pricingNote}</p>
        <p className="mt-2 text-sm font-medium text-chocolate">{t.pendingNote}</p>
        {serverError && (
          <p role="alert" className="mt-4 rounded-sm border border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
            {message(serverError)}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="mt-6 inline-flex h-14 w-full items-center justify-center rounded-full bg-espresso px-10 text-lg font-semibold text-ivory transition hover:bg-chocolate disabled:opacity-60 sm:w-auto"
        >
          {submitting ? t.sending : t.submit}
        </button>
        <p className="mt-4 text-xs text-mocha">{t.privacy}</p>
      </div>
    </form>
  );
}

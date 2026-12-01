import Link from "next/link";
import { notFound } from "next/navigation";
import { updateBooking } from "../../../actions";
import { requireAdmin } from "@/lib/admin/auth";
import { badgeClass, dayLong, sentOn, serviceLabel, statusLabel, timeLabel, type Status } from "@/lib/admin/format";
import { whatsappLink } from "@/lib/admin/whatsapp";
import { todayInChad } from "@/lib/booking/schema";
import { createAdminClient } from "@/lib/supabase/admin";
import { fr } from "@/content/dictionaries/fr";

type Booking = {
  id: string; reference: string; status: Status; created_at: string;
  full_name: string; phone: string; email: string | null; language: string;
  service: string; hairstyle: string | null; preferences: string | null; notes: string | null;
  preferred_date: string; preferred_time: string; reference_photo_path: string | null;
  admin_note: string | null; proposed_date: string | null; proposed_time: string | null; quote_note: string | null;
};

const banners: Record<string, string> = {
  approve: "Demande approuvée.",
  decline: "Demande refusée.",
  propose: "Autre créneau enregistré.",
  cancel: "Demande annulée.",
  reopen: "Demande remise en attente.",
  save: "Notes enregistrées.",
};
const errors: Record<string, string> = {
  date: "Choisissez une date à partir d'aujourd'hui pour proposer un autre créneau.",
  save: "L'enregistrement a échoué. Réessayez dans un instant.",
};

const card = "rounded-sm border border-champagne/60 bg-white px-5 py-6";
const label = "text-xs font-medium uppercase tracking-[0.2em] text-mocha";
const field = "w-full rounded-sm border border-espresso/30 bg-white px-4 py-3 text-base text-espresso focus:border-espresso focus:outline-none focus:ring-2 focus:ring-champagne";

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { saved, error } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const db = createAdminClient();
  const { data } = await db.from("bookings").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const b = data as Booking;

  let photoUrl: string | null = null;
  if (b.reference_photo_path) {
    const signed = await db.storage.from("booking-photos").createSignedUrl(b.reference_photo_path, 600);
    photoUrl = signed.data?.signedUrl ?? null;
  }

  const tel = `tel:${b.phone.replace(/[^\d+]/g, "")}`;
  const wa = whatsappLink(b, b.phone);
  const btn = "inline-flex h-12 items-center justify-center rounded-full px-6 font-semibold";

  return (
    <>
      <Link href="/admin" className="inline-flex min-h-11 items-center text-sm font-semibold text-chocolate underline underline-offset-4">
        ← Toutes les demandes
      </Link>

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-3xl text-espresso">{b.full_name}</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeClass[b.status]}`}>{statusLabel(b.status)}</span>
      </div>
      <p className="mt-1 text-mocha">{b.reference} · reçue le {sentOn(b.created_at)}</p>

      {saved && banners[saved] && (
        <p role="status" className="mt-5 rounded-sm border border-green-700 bg-green-50 px-4 py-3 text-sm font-medium text-green-900">{banners[saved]}</p>
      )}
      {error && errors[error] && (
        <p role="alert" className="mt-5 rounded-sm border border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{errors[error]}</p>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className={card}>
          <h2 className="font-serif text-2xl text-espresso">Client</h2>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className={label}>Téléphone</dt>
              <dd className="mt-1 text-lg text-espresso">{b.phone}</dd>
              <div className="mt-3 flex flex-wrap gap-3">
                <a href={tel} className={`${btn} border border-espresso text-espresso hover:bg-espresso hover:text-ivory`}>Appeler</a>
                <a href={wa} target="_blank" rel="noopener noreferrer" className={`${btn} bg-espresso text-ivory hover:bg-chocolate`}>WhatsApp</a>
              </div>
              <p className="mt-2 text-xs text-mocha">Le bouton WhatsApp prépare un message adapté au statut actuel de la demande.</p>
            </div>
            {b.email && (
              <div>
                <dt className={label}>E-mail</dt>
                <dd className="mt-1"><a href={`mailto:${b.email}`} className="break-all text-espresso underline underline-offset-4">{b.email}</a></dd>
              </div>
            )}
            <div>
              <dt className={label}>Langue</dt>
              <dd className="mt-1">{b.language === "fr" ? "Français" : "English"}</dd>
            </div>
          </dl>
        </section>

        <section className={card}>
          <h2 className="font-serif text-2xl text-espresso">Demande</h2>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className={label}>Date souhaitée</dt>
              <dd className="mt-1 text-espresso">{dayLong(b.preferred_date)}{b.preferred_time !== "flexible" ? `, ${timeLabel(b.preferred_time).toLowerCase()}` : " (horaire flexible)"}</dd>
            </div>
            <div>
              <dt className={label}>Service</dt>
              <dd className="mt-1 text-espresso">{serviceLabel(b.service)}</dd>
            </div>
            {b.hairstyle && (
              <div>
                <dt className={label}>Style choisi dans la galerie</dt>
                <dd className="mt-1 text-espresso">{b.hairstyle}</dd>
              </div>
            )}
            {b.notes && (
              <div>
                <dt className={label}>Description de la coiffure</dt>
                <dd className="mt-1 whitespace-pre-line text-espresso">{b.notes}</dd>
              </div>
            )}
            {b.preferences && (
              <div>
                <dt className={label}>Longueur ou préférences</dt>
                <dd className="mt-1 whitespace-pre-line text-espresso">{b.preferences}</dd>
              </div>
            )}
          </dl>
          {photoUrl && (
            <div className="mt-5">
              <p className={label}>Photo de référence</p>
              <a href={photoUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoUrl} alt="Photo de référence envoyée par le client" className="max-h-96 w-auto rounded-sm ring-1 ring-champagne" />
              </a>
              <p className="mt-1 text-xs text-mocha">Appuyez sur la photo pour l&apos;ouvrir en grand. Le lien expire après dix minutes.</p>
            </div>
          )}
          {b.reference_photo_path && !photoUrl && <p className="mt-5 text-sm text-red-800">La photo n&apos;a pas pu être chargée.</p>}
        </section>
      </div>

      <section className={`${card} mt-5`}>
        <h2 className="font-serif text-2xl text-espresso">Votre réponse</h2>
        <p className="mt-2 text-sm text-mocha">
          Le client voit le statut et vos messages sur la page « Suivre ma demande », avec sa référence et son numéro de téléphone.
        </p>

        <form action={updateBooking} className="mt-6 space-y-6">
          <input type="hidden" name="id" value={b.id} />

          <div>
            <label htmlFor="admin_note" className="block text-sm font-semibold text-espresso">Message pour le client</label>
            <textarea id="admin_note" name="admin_note" rows={3} maxLength={1000} defaultValue={b.admin_note ?? ""} className={`${field} mt-2`} />
          </div>
          <div>
            <label htmlFor="quote_note" className="block text-sm font-semibold text-espresso">Devis (prix)</label>
            <p className="mt-1 text-sm text-mocha">Les prix sont sur devis : indiquez ici le tarif proposé.</p>
            <textarea id="quote_note" name="quote_note" rows={2} maxLength={1000} defaultValue={b.quote_note ?? ""} className={`${field} mt-2`} />
          </div>

          <div className="rounded-sm border border-champagne/60 bg-sand/60 p-4">
            <p className="text-sm font-semibold text-espresso">Proposer un autre créneau</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="proposed_date" className="block text-sm text-mocha">Date</label>
                <input id="proposed_date" name="proposed_date" type="date" min={todayInChad()} defaultValue={b.proposed_date ?? ""} className={`${field} mt-1 h-12`} />
              </div>
              <div>
                <label htmlFor="proposed_time" className="block text-sm text-mocha">Moment de la journée</label>
                <select id="proposed_time" name="proposed_time" defaultValue={b.proposed_time ?? ""} className={`${field} mt-1 h-12`}>
                  <option value="">Peu importe</option>
                  {Object.entries(fr.booking.times).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" name="intent" value="propose" className={`${btn} mt-4 border border-espresso text-espresso hover:bg-espresso hover:text-ivory`}>
              Proposer ce créneau
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button type="submit" name="intent" value="approve" className={`${btn} bg-espresso text-ivory hover:bg-chocolate`}>Approuver la demande</button>
            <button type="submit" name="intent" value="decline" className={`${btn} border border-red-800 text-red-900 hover:bg-red-800 hover:text-white`}>Refuser</button>
            <button type="submit" name="intent" value="save" className={`${btn} border border-espresso text-espresso hover:bg-espresso hover:text-ivory`}>Enregistrer les notes</button>
            {b.status !== "pending" && (
              <button type="submit" name="intent" value="reopen" className={`${btn} text-chocolate underline underline-offset-4`}>Remettre en attente</button>
            )}
            {b.status !== "cancelled" && (
              <button type="submit" name="intent" value="cancel" className={`${btn} text-chocolate underline underline-offset-4`}>Annuler la demande</button>
            )}
          </div>
        </form>
      </section>
    </>
  );
}

"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "@/app/admin/actions";

const input =
  "h-12 w-full rounded-sm border border-espresso/30 bg-white px-4 text-base text-espresso focus:border-espresso focus:outline-none focus:ring-2 focus:ring-champagne";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, { error: null });
  return (
    <form action={action} className="mt-8 space-y-5">
      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-espresso">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={`${input} mt-2`} />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-semibold text-espresso">Mot de passe</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={`${input} mt-2`} />
      </div>
      {state.error && (
        <p role="alert" className="rounded-sm border border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="h-13 w-full rounded-full bg-espresso font-semibold text-ivory transition hover:bg-chocolate disabled:opacity-60">
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}

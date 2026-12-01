import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { getAdmin } from "@/lib/admin/auth";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <p className="text-xs font-medium uppercase tracking-[0.3em] text-mocha">Hair by Annie</p>
      <h1 className="mt-3 font-serif text-4xl text-espresso">Administration</h1>
      <p className="mt-3 text-mocha">Espace réservé à Annie.</p>
      <LoginForm />
    </main>
  );
}

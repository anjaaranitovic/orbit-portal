import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import NavLinks from "@/components/NavLinks";
import SubmitButton from "@/components/SubmitButton";
import { supabaseServer } from "@/lib/supabase/server";
import { signOutAction } from "./actions";

// Everything inside (app) requires a signed-in user. The middleware already
// redirects, this is a second check on the server.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const isDemo = user.email === process.env.DEMO_EMAIL;

  return (
    <div className="md:grid md:min-h-screen md:grid-cols-[220px_1fr]">
      <aside className="border-b border-line bg-white px-4 py-4 md:flex md:flex-col md:border-b-0 md:border-r md:py-6">
        <div className="flex items-center justify-between gap-4 md:block">
          <Logo href="/dashboard" />
          <div className="md:mt-8">
            <NavLinks />
          </div>
        </div>
        <div className="mt-4 hidden md:mt-auto md:block">
          <p className="truncate text-xs text-muted" title={user.email}>
            {user.email}
          </p>
          <form action={signOutAction} className="mt-2">
            <SubmitButton variant="ghost" pendingText="Signing out…" className="h-9 w-full">
              Sign out
            </SubmitButton>
          </form>
        </div>
      </aside>

      <div className="min-w-0">
        {isDemo && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900">
            You&apos;re in the shared demo workspace. Feel free to add, edit and delete anything.
          </div>
        )}
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8">{children}</main>
        <form action={signOutAction} className="px-4 pb-8 md:hidden">
          <SubmitButton variant="ghost" pendingText="Signing out…" className="w-full">
            Sign out ({user.email})
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}

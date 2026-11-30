import Logo from "@/components/Logo";
import AuthForm from "@/components/AuthForm";
import SubmitButton from "@/components/SubmitButton";
import { demoLoginAction } from "./actions";

type Props = { searchParams: Promise<{ next?: string; mode?: string; error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next, mode, error } = await searchParams;

  return (
    <div className="grid min-h-screen place-items-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="card p-6">
          <AuthForm next={next ?? "/dashboard"} initialMode={mode === "signup" ? "signup" : "login"} />
        </div>

        <div className="mt-4 card p-4 text-center">
          <p className="text-sm text-muted">Just looking around?</p>
          <form action={demoLoginAction} className="mt-2">
            <SubmitButton variant="ghost" pendingText="Opening demo…" className="w-full">
              Continue with the demo account
            </SubmitButton>
          </form>
          {error === "demo" && <p className="mt-2 text-sm text-red-700">The demo account isn&apos;t set up yet.</p>}
        </div>
      </div>
    </div>
  );
}

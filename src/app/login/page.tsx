import Link from "next/link";
import { ArrowRight, LockKeyhole, Volume2, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="mx-auto flex w-fit items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Volume2 size={22} />
          </span>
          <div>
            <span className="text-xl font-bold font-heading tracking-tight">Callflow</span>
            <span className="ml-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Studio</span>
          </div>
        </Link>

        {/* Card */}
        <div className="mt-10 rounded-2xl border border-border/50 bg-card p-7 shadow-2xl shadow-black/5 sm:p-9">
          <div className="mb-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Welcome back</p>
            <h1 className="mt-3 text-2xl font-bold font-heading tracking-tight">Sign in to your workspace</h1>
            <p className="mt-2 text-sm text-muted-foreground">Use the demo account to explore the full product.</p>
          </div>

          {/* Demo credentials */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <LockKeyhole size={14} />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-primary">Demo account</p>
                <p className="mt-0.5 text-sm font-semibold">jordan@acme.example</p>
                <p className="text-xs text-muted-foreground">Acme Support · Sample workspace</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/app"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-lg shadow-primary/15 transition hover:scale-[1.01] hover:shadow-xl active:scale-[0.98]"
            >
              Continue with demo account <ArrowRight size={16} />
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background text-sm font-semibold text-foreground transition hover:bg-muted active:scale-[0.98]"
            >
              Create a new account
            </Link>
            <Link
              href="/forgot-password"
              className="text-center text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              Forgot your password?
            </Link>
          </div>

          {/* Trust line */}
          <div className="mt-7 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck size={14} className="text-success" />
            No real credentials required · Demo workspace
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Need help?{" "}
          <a href="#" className="font-medium text-primary hover:underline">Contact support</a>
        </p>
      </div>
    </main>
  );
}

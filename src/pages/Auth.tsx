import { useNavigate, Link } from "react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Plane, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { CloudFloor } from "@/components/sky-backdrop";
import { usePageMeta } from "@/hooks/use-page-meta";

type AuthMode = "signin" | "signup";

/** Rendered at /sign-in (mode="signin") and /sign-up (mode="signup"). */
export default function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ kind: "error" | "info"; text: string } | null>(null);

  usePageMeta(
    mode === "signin" ? "Sign in — Flight Price Notifier" : "Sign up — Flight Price Notifier",
    mode === "signin"
      ? "Sign in to manage your fare alerts."
      : "Create an account to start tracking fares.",
  );

  // If already signed in, go straight to the dashboard.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate("/app", { replace: true });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") navigate("/app", { replace: true });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage({ kind: "error", text: error.message });
      }
      // Success handled by onAuthStateChange → redirect to /app
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) {
        setMessage({ kind: "error", text: error.message });
      } else if (!data.session) {
        setMessage({
          kind: "info",
          text: "Check your email to confirm your account, then sign in.",
        });
      }
    }
    setLoading(false);
  }

  return (
    <div className="sky-bg relative flex min-h-screen flex-col overflow-x-clip text-foreground">
      <CloudFloor />
      <header className="relative border-b border-white/20 bg-[#4d6da7]/35 text-white backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-md font-display text-sm font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <Plane className="h-5 w-5" />
            Flight Price Notifier
          </Link>
        </div>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md animate-fade-up">
          <div className="rounded-[2rem] border border-border bg-card p-8 card-glow sm:p-10">
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              {mode === "signin" ? "Welcome back．登入" : "Create account．註冊"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {mode === "signin"
                ? "Sign in to manage your fare alerts."
                : "Create an account to start tracking fares."}
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-xl border-white/80 bg-secondary px-4"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-xl border-white/80 bg-secondary px-4"
                />
              </div>

              {message && (
                <p
                  className={
                    message.kind === "error" ? "text-sm text-destructive" : "text-sm text-primary"
                  }
                  role={message.kind === "error" ? "alert" : "status"}
                >
                  {message.text}
                </p>
              )}

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {mode === "signin" ? "Sign in / 登入" : "Create account / 註冊"}
              </Button>
            </form>

            <button
              type="button"
              onClick={() => {
                setMessage(null);
                navigate(mode === "signin" ? "/sign-up" : "/sign-in");
              }}
              className="mt-6 w-full rounded-md text-center text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {mode === "signin"
                ? "No account yet? Create one"
                : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

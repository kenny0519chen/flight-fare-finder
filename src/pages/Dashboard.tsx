import { useNavigate, useRouteLoaderData } from "react-router";
import { Plane, LogOut, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { CloudFloor } from "@/components/sky-backdrop";
import { usePageMeta } from "@/hooks/use-page-meta";
import { AUTHENTICATED_ROUTE_ID, type AuthenticatedData } from "@/lib/auth-route";

/** Rendered at /app, behind the auth guard in src/router.tsx. */
export default function DashboardPage() {
  const { user } = useRouteLoaderData(AUTHENTICATED_ROUTE_ID) as AuthenticatedData;
  const navigate = useNavigate();

  usePageMeta("Dashboard — Flight Price Notifier", "Manage your flight fare alerts.");

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate("/", { replace: true });
  }

  return (
    <div className="sky-bg relative flex min-h-screen flex-col overflow-x-clip text-foreground">
      <CloudFloor />
      <header className="sticky top-0 z-10 border-b border-white/20 bg-[#4d6da7]/35 text-white backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-2 font-display text-sm font-semibold tracking-tight">
            <Plane className="h-5 w-5" />
            Flight Price Notifier
          </div>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </Button>
        </div>
      </header>

      <main className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <div className="animate-fade-in rounded-[2rem] border border-border bg-card p-10 card-glow sm:p-14">
          <div className="chrome-chip mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full">
            <Bell className="h-8 w-8 text-primary" />
          </div>
          <h1 className="break-words font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Welcome aboard, {user.email}
          </h1>
          <p className="mt-3 max-w-md text-muted-foreground">
            你的票價追蹤儀表板即將上線。
            <br />
            <span className="text-sm">
              Route subscriptions, target prices, and fare tracking are coming in the next
              milestone.
            </span>
          </p>
        </div>
      </main>
    </div>
  );
}

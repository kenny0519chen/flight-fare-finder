import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useRouteLoaderData } from "react-router";
import { Plane, LogOut, Bell, BellRing, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { CloudFloor } from "@/components/sky-backdrop";
import { usePageMeta } from "@/hooks/use-page-meta";
import { AUTHENTICATED_ROUTE_ID, type AuthenticatedData } from "@/lib/auth-route";
import {
  PLANS,
  listSubscriptions,
  saveSubscription,
  type Plan,
  type Subscription,
} from "@/lib/flight-api";

const twd = (n: number) => `NT$${n.toLocaleString("en-US")}`;

/** Rendered at /app, behind the auth guard in src/router.tsx. */
export default function DashboardPage() {
  const { user } = useRouteLoaderData(AUTHENTICATED_ROUTE_ID) as AuthenticatedData;
  const navigate = useNavigate();
  const email = (user.email ?? "").toLowerCase();

  const [subs, setSubs] = useState<Record<string, Subscription>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  usePageMeta("Dashboard — Flight Price Notifier", "Manage your flight fare alerts.");

  useEffect(() => {
    if (!email) return;
    let cancelled = false;
    listSubscriptions(email)
      .then((rows) => {
        if (!cancelled) setSubs(Object.fromEntries(rows.map((r) => [r.route, r])));
      })
      .catch((err: Error) => !cancelled && setLoadError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [email]);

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

      <main className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 py-14">
        <div className="animate-fade-in mb-10 text-center">
          <div className="chrome-chip mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full">
            <Bell className="h-7 w-7 text-primary" />
          </div>
          <h1 className="break-words font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Welcome aboard, {user.email}
          </h1>
          <p className="mt-3 text-white/85">
            選一條航線、設定目標價，票價降到目標以下時我們會寄 email 通知你。
          </p>
        </div>

        {loadError && (
          <p className="mb-6 rounded-xl bg-destructive/90 px-4 py-2 text-sm text-destructive-foreground">
            讀取訂閱失敗：{loadError}
          </p>
        )}

        <div className="grid w-full max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <PlanCard
              key={plan.route}
              plan={plan}
              email={email}
              loading={loading}
              subscription={subs[plan.route]}
              onSaved={(s) => setSubs((prev) => ({ ...prev, [s.route]: s }))}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

function PlanCard({
  plan,
  email,
  loading,
  subscription,
  onSaved,
}: {
  plan: Plan;
  email: string;
  loading: boolean;
  subscription: Subscription | undefined;
  onSaved: (s: Subscription) => void;
}) {
  const subscribed = Boolean(subscription);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showForm = !subscribed || editing;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const target = Number(value);
    if (!Number.isFinite(target) || target <= 0) {
      setError("請輸入大於 0 的金額（新台幣）");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const saved = await saveSubscription(email, plan.name, Math.round(target));
      onSaved(saved);
      setEditing(false);
      setValue("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="animate-fade-in flex flex-col rounded-[2rem] border border-border bg-card p-7 text-left card-glow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight">{plan.label}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {plan.route} · 目前最低價約 {twd(plan.hintTwd)}
          </p>
        </div>
        {subscribed && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
            <Check className="h-3.5 w-3.5" />
            已訂閱
          </span>
        )}
      </div>

      {loading ? (
        <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> 讀取中…
        </div>
      ) : (
        <>
          {subscribed && (
            <div className="mt-6 rounded-2xl bg-muted/60 px-4 py-3">
              <p className="text-xs text-muted-foreground">目標價</p>
              <p className="font-display text-2xl font-semibold">
                {twd(subscription!.target_price)}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <BellRing className="h-3.5 w-3.5" /> 降到這個價格以下時會寄信給你
              </p>
            </div>
          )}

          {showForm ? (
            <form onSubmit={handleSubmit} className="mt-6 space-y-3">
              <label className="block text-sm font-medium" htmlFor={`target-${plan.name}`}>
                目標價（新台幣）
              </label>
              <Input
                id={`target-${plan.name}`}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                placeholder={`例如 ${Math.round(plan.hintTwd * 1.1)}`}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                disabled={saving}
                required
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {subscribed ? "儲存目標價" : "開始追蹤"}
                </Button>
                {subscribed && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditing(false);
                      setError(null);
                    }}
                    disabled={saving}
                  >
                    取消
                  </Button>
                )}
              </div>
            </form>
          ) : (
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => {
                setValue(String(subscription!.target_price));
                setEditing(true);
              }}
            >
              更新目標價
            </Button>
          )}
        </>
      )}
    </div>
  );
}

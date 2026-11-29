import { Link } from "react-router";
import { useEffect, useRef, type ReactNode } from "react";
import { Plane, Bell, XCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CloudFloor } from "@/components/sky-backdrop";
import { usePageMeta } from "@/hooks/use-page-meta";

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

const FEATURES = [
  {
    icon: Plane,
    title: "盯緊熱門航線",
    subtitle: "Always-on route watching",
    description: "持續監控台北出發的熱門航線（東京、首爾），自動抓最低票價。",
  },
  {
    icon: Bell,
    title: "達標自動通知",
    subtitle: "Target-price email alerts",
    description: "低於你設定的目標價，就寄 email 提醒你，附上立即訂購連結。",
  },
  {
    icon: XCircle,
    title: "隨時取消",
    subtitle: "Cancel anytime",
    description: "月訂閱制，不想用隨時停，沒有綁約。",
  },
];

export default function LandingPage() {
  usePageMeta(
    "Flight Price Notifier — 機票降價通知",
    "Set a route and a target price — we email you when the fare drops. 設定航線與目標價，機票降價就通知你。",
  );

  return (
    <div className="sky-bg relative flex min-h-screen flex-col overflow-x-clip text-foreground">
      <CloudFloor />

      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-white/20 bg-[#4d6da7]/35 text-white backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2 font-display text-sm font-semibold tracking-tight">
            <Plane className="h-5 w-5" />
            Flight Price Notifier
          </div>
          <Button asChild size="sm">
            <Link to="/sign-in">Sign in / 登入</Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-28">
          <div className="text-white">
            <div className="animate-fade-up">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 px-4 py-1.5 text-sm text-white backdrop-blur">
                <Plane className="h-4 w-4 animate-float" />
                台北出發 · Tokyo · Seoul
              </div>
            </div>
            <h1
              className="animate-fade-up font-display text-[2.6rem] font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-[4.25rem]"
              style={{ animationDelay: "0.1s" }}
            >
              <span className="glow-text">Flight Price Notifier</span>
            </h1>
            <p
              className="mt-7 animate-fade-up text-xl font-bold sm:text-2xl"
              style={{ animationDelay: "0.2s" }}
            >
              設定航線與目標價，機票降價就通知你
            </p>
            <p
              className="mt-3 max-w-xl animate-fade-up text-lg text-white/85"
              style={{ animationDelay: "0.3s" }}
            >
              Set a route and a target price — we email you when the fare drops.
            </p>
            <div className="mt-10 animate-fade-up" style={{ animationDelay: "0.4s" }}>
              <Button asChild size="lg" className="px-8">
                <Link to="/sign-in">
                  Sign in / 登入
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Artwork: a chrome whale gliding over the clouds */}
          <figure
            className="animate-fade-in mx-auto w-full max-w-md lg:max-w-none"
            style={{ animationDelay: "0.25s" }}
          >
            <div className="rounded-[2.25rem] bg-[linear-gradient(160deg,#ffffff,#c3d0e8_40%,#8c9bbb_55%,#f4f7fc)] p-[3px] shadow-[0_40px_80px_-30px_rgb(22_38_74/0.6)]">
              <img
                src="/theme/whale.webp"
                alt=""
                width={1000}
                height={1151}
                className="block aspect-[1000/1151] w-full rounded-[2.1rem] object-cover"
              />
            </div>
          </figure>
        </div>
      </section>

      {/* Features */}
      <section className="relative mx-auto w-full max-w-6xl px-4 pb-24">
        <div className="grid gap-6 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <Reveal key={f.title}>
              <div className="h-full rounded-[1.75rem] border border-border bg-card p-8 transition-colors card-glow hover:bg-white/70">
                <div className="chrome-chip mb-6 flex h-12 w-12 items-center justify-center rounded-full">
                  <f.icon className="h-6 w-6 text-primary" />
                </div>
                <h2 className="text-lg font-bold">{f.title}</h2>
                <p className="mt-1 text-sm font-semibold text-primary">{f.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {f.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative mt-auto">
        <div className="mx-auto flex h-40 w-full max-w-6xl items-end justify-center px-4 pb-8 text-sm font-medium text-[#16264a]/75">
          © 2026 Flight Price Notifier
        </div>
      </footer>
    </div>
  );
}

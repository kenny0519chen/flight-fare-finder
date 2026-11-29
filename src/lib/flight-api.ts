// Client for the Flight Price Notifier AWS backend (API Gateway → Lambda → DynamoDB).
// The browser holds no AWS credentials: it only calls these public HTTP endpoints.
// Override the base URL with VITE_FLIGHT_API_URL (Vercel env var) if the API moves.
const API_BASE = (
  import.meta.env["VITE_FLIGHT_API_URL"] || "https://nqmkopu2mc.execute-api.us-east-1.amazonaws.com"
).replace(/\/+$/, "");

export type PlanName = "tokyo" | "seoul" | "london";

export type Subscription = {
  email: string;
  route: string;
  plan_name: PlanName;
  origin: string;
  destination: string;
  target_price: number;
  currency: "TWD";
  created_at?: string;
  updated_at?: string;
};

export type Plan = {
  name: PlanName;
  label: string;
  route: string;
  /** Rough current cheapest fare, shown as a hint so users pick a sane budget. */
  hintTwd: number;
};

export const PLANS: Plan[] = [
  { name: "tokyo", label: "台北 ✈ 東京", route: "TPE-TYO", hintTwd: 9325 },
  { name: "seoul", label: "台北 ✈ 首爾", route: "TPE-SEL", hintTwd: 5989 },
  { name: "london", label: "台北 ✈ 倫敦", route: "TPE-LON", hintTwd: 24151 },
];

async function readJson(res: Response) {
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.ok === false) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return body;
}

export async function listSubscriptions(email: string): Promise<Subscription[]> {
  const res = await fetch(`${API_BASE}/subscriptions?email=${encodeURIComponent(email)}`);
  const body = await readJson(res);
  return body.subscriptions as Subscription[];
}

export async function saveSubscription(
  email: string,
  plan_name: PlanName,
  target_price: number,
): Promise<Subscription> {
  const res = await fetch(`${API_BASE}/subscribe`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, plan_name, target_price }),
  });
  const body = await readJson(res);
  return body.subscription as Subscription;
}

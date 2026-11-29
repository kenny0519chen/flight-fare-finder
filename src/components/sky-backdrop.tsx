/** Decorative sea of clouds pinned to the bottom of a page. Pair with `sky-bg` on the page root. */
export function CloudFloor() {
  return (
    <div
      aria-hidden
      className="cloud-floor pointer-events-none absolute inset-x-0 bottom-0 h-[52vh] max-h-[560px] min-h-[280px]"
    />
  );
}

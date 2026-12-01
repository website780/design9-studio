/** A thin line arrow, as used on the round buttons. */
export default function Arrow({ dir = "right", size = 16 }: { dir?: "left" | "right" | "down"; size?: number }) {
  const d =
    dir === "left"
      ? "M13 8H3M7.5 3.5 3 8l4.5 4.5"
      : dir === "down"
        ? "M8 3v10M3.5 8.5 8 13l4.5-4.5"
        : "M3 8h10M8.5 3.5 13 8l-4.5 4.5";
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

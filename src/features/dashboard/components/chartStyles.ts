export const chartTooltip = {
  backgroundColor: "rgba(21,42,58,.96)",
  cornerRadius: 12,
  padding: 12,
  boxPadding: 5,
  bodySpacing: 5,
  titleFont: { size: 13 },
  bodyFont: { size: 13 },
};
export function chartAnimation() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? (false as const)
    : { duration: 380, easing: "easeOutQuart" as const };
}

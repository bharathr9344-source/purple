const PALETTE = ["#7b3ff2", "#f59e0b", "#ec4899", "#10b981", "#0ea5e9", "#ef4444"];

export function colorFor(index) {
  return PALETTE[index % PALETTE.length];
}

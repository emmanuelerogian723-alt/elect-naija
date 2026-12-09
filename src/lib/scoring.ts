export function pointsFor(correct: boolean, base: number) { return correct ? base : 0; }

export function accuracy(correct: number, total: number) {
  if (!total) return 0;
  return Math.round((correct / total) * 1000) / 10;
}

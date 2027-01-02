// "credited" is the cumulative settled gift amount (received OR discarded).
// Settle each gift once, including overflow, so spending never reopens it.
export function calculateGift(balance: number, localCredited: number, serverCredited: number, totalSent: number, limit: number, localDiscarded = 0, serverDiscarded = 0) {
  const previous = Math.min(totalSent, Math.max(serverCredited, localCredited));
  const incoming = Math.max(0, totalSent - previous);
  const amount = Math.max(0, Math.min(limit - balance, incoming));
  const overflow = incoming - amount;
  const discarded = Math.min(previous, Math.max(localDiscarded, serverDiscarded)) + overflow;
  return { amount, credited: totalSent, pending: 0, discarded, overflow };
}

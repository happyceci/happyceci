// Credits are cumulative. Existing saved receipts win over repeated responses,
// while the server's acknowledgement prevents re-crediting an old gift.
export function calculateGift(balance: number, localCredited: number, serverCredited: number, totalSent: number, limit: number) {
  const previous=Math.min(totalSent,Math.max(serverCredited,localCredited));
  const amount=Math.max(0,Math.min(limit-balance,totalSent-previous));
  return {amount,credited:previous+amount,pending:Math.max(0,totalSent-previous-amount)};
}

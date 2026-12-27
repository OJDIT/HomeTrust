export function formatNairaKobo(amountKobo: number): string {
  if (!Number.isSafeInteger(amountKobo) || amountKobo < 0) throw new RangeError("Amount must be a non-negative integer number of kobo.");
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 }).format(amountKobo / 100);
}

export function nairaToKobo(amount: string): number {
  if (!/^\d+(?:\.\d{1,2})?$/.test(amount)) throw new Error("Enter an amount with up to two decimal places.");
  const [naira, fraction = ""] = amount.split(".");
  const kobo = Number(naira) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(kobo)) throw new RangeError("Amount is too large.");
  return kobo;
}

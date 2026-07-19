export function formatMoney(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function formatDate(value: string, options?: Intl.DateTimeFormatOptions) {
  if (!value) return "Not selected";
  return new Intl.DateTimeFormat("en-NG", options ?? {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

export function shortHubName(value: string) {
  return value.split(" — ")[0];
}

export function formatMoney(n: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(n);
}

export function decisionLabel(decision: string): string {
  switch (decision) {
    case "go":
      return "Good to go";
    case "stretch":
      return "Slight stretch";
    case "switch":
      return "Consider switching";
    case "explore":
      return "Explore options";
    default:
      return decision;
  }
}

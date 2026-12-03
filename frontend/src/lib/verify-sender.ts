/** Official hiring domains, per the Fraud Notice policy. */
export const OFFICIAL_DOMAINS = ["speshway.com", "speshwaysolutions.in"] as const;

export type SenderVerdict =
  | { status: "official"; domain: string }
  | { status: "scam"; domain: string }
  | { status: "invalid" };

export function verifySender(input: string): SenderVerdict {
  const email = input.trim().toLowerCase();
  const match = /^[^\s@]+@([^\s@]+\.[^\s@]+)$/.exec(email);
  if (!match) return { status: "invalid" };
  const domain = match[1];
  return (OFFICIAL_DOMAINS as readonly string[]).includes(domain)
    ? { status: "official", domain }
    : { status: "scam", domain };
}

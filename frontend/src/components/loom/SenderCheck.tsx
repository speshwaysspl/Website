import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { verifySender, type SenderVerdict } from "@/lib/verify-sender";

/* ─────────── Candidate door: verify a recruiter email on the spot ─────────── */
export default function SenderCheck({ light = false }: { light?: boolean }) {
  const [value, setValue] = useState("");
  const [verdict, setVerdict] = useState<SenderVerdict | null>(null);

  return (
    <div>
      <form
        onSubmit={(e) => { e.preventDefault(); setVerdict(verifySender(value)); }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <label htmlFor="sender" className="sr-only">Recruiter's email address</label>
        <input
          id="sender"
          type="text"
          inputMode="email"
          value={value}
          onChange={(e) => { setValue(e.target.value); setVerdict(null); }}
          placeholder="Paste the recruiter's email, e.g. hr@…"
          className={light ? "h-12 flex-1 rounded-full border border-[hsl(var(--ink)/0.2)] bg-white px-5 text-[15px] text-[hsl(var(--ink))] placeholder:text-[hsl(var(--ink-soft))] focus:border-[hsl(var(--indigo))] focus:outline-none" : "h-12 flex-1 rounded-full border border-[hsl(var(--cotton)/0.5)] bg-[hsl(var(--cotton)/0.1)] px-5 text-[15px] text-[hsl(var(--cotton))] placeholder:text-[hsl(40_40%_86%)] focus:border-[hsl(var(--cotton))] focus:outline-none"}
        />
        <button type="submit" className={light ? "h-12 rounded-full border-[3px] border-[#3E3E3E] bg-gradient-to-b from-[#292929] to-[#111] px-6 text-[15px] font-medium text-white hover:opacity-90" : "h-12 rounded-full bg-[hsl(var(--cotton))] px-6 text-[15px] font-medium text-[hsl(var(--ink))] hover:bg-white"}>
          Check sender
        </button>
      </form>
      <div aria-live="polite" className="mt-3 min-h-[48px] text-[15px]">
        {verdict?.status === "official" && (
          <p className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span><strong>@{verdict.domain} is an official Speshway domain.</strong> We still never charge a fee at any stage.</span></p>
        )}
        {verdict?.status === "scam" && (
          <p className="flex items-start gap-2"><ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span><strong>@{verdict.domain} is not ours.</strong> Speshway hires only from @speshway.com or @speshwaysolutions.in. Don't pay or share documents; <Link to="/fraud-notice" className="underline">report it</Link>.</span></p>
        )}
        {verdict?.status === "invalid" && <p>Enter a full email address, like name@domain.com.</p>}
      </div>
    </div>
  );
}


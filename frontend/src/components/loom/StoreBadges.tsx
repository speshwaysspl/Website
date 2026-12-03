// "Get it on Google Play" / "Download on the App Store" buttons in the stores' own black-badge style.
import { SiGoogleplay, SiApple } from "react-icons/si";
import { ExternalLink } from "lucide-react";

const badge =
  "inline-flex h-14 items-center gap-3 rounded-xl bg-black px-4 text-white shadow-[0_8px_20px_-10px_rgba(0,0,0,0.6)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

export function hasStoreLinks(p: { playStoreUrl?: string; appStoreUrl?: string }) {
  return !!(p.playStoreUrl || p.appStoreUrl);
}

export default function StoreBadges({ playStoreUrl, appStoreUrl, demoUrl, size = "md" }: { playStoreUrl?: string; appStoreUrl?: string; demoUrl?: string; size?: "md" | "sm" }) {
  const sm = size === "sm";
  const cls = sm ? badge.replace("h-14", "h-12").replace("px-4", "px-3.5") : badge;
  return (
    <div className="flex flex-wrap gap-3">
      {playStoreUrl && (
        <a href={playStoreUrl} target="_blank" rel="noopener noreferrer" className={cls} aria-label="Get it on Google Play">
          <SiGoogleplay className={sm ? "h-5 w-5" : "h-6 w-6"} aria-hidden="true" />
          <span className="text-left leading-none">
            <span className="block text-[10px] uppercase tracking-wide opacity-80">Get it on</span>
            <span className={`block font-semibold ${sm ? "text-base" : "text-lg"}`}>Google Play</span>
          </span>
        </a>
      )}
      {appStoreUrl && (
        <a href={appStoreUrl} target="_blank" rel="noopener noreferrer" className={cls} aria-label="Download on the App Store">
          <SiApple className={sm ? "h-5 w-5" : "h-6 w-6"} aria-hidden="true" />
          <span className="text-left leading-none">
            <span className="block text-[10px] opacity-80">Download on the</span>
            <span className={`block font-semibold ${sm ? "text-base" : "text-lg"}`}>App Store</span>
          </span>
        </a>
      )}
      {demoUrl && (
        <a href={demoUrl} target="_blank" rel="noopener noreferrer" className={cls.replace("bg-black", "bg-white").replace("text-white", "text-black") + " ring-1 ring-black/15"}>
          <ExternalLink className={sm ? "h-5 w-5" : "h-6 w-6"} aria-hidden="true" />
          <span className="text-left leading-none">
            <span className="block text-[10px] uppercase tracking-wide opacity-60">Try it live</span>
            <span className={`block font-semibold ${sm ? "text-base" : "text-lg"}`}>Web demo</span>
          </span>
        </a>
      )}
    </div>
  );
}

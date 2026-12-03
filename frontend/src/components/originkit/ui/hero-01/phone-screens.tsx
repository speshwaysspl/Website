// Illustrative app screens for the hero phone mockups (drawn in code, generic content, no client data).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Search, MapPin, Star, Heart, Home, CalendarDays, User, Bell, TrendingUp, ShoppingBag, Package, BarChart3 } from "lucide-react";

const Status = ({ dark = false }: { dark?: boolean }) => (
  <div className={`flex items-center justify-between px-5 pt-3 text-[9px] font-semibold ${dark ? "text-white" : "text-[#010110]"}`}>
    <span>9:41</span>
    <span className="flex items-center gap-1">
      <span className="flex h-2 items-end gap-[1px]">{[3, 5, 7, 9].map((h) => <span key={h} className={`w-[2px] rounded-sm ${dark ? "bg-white" : "bg-[#010110]"}`} style={{ height: h }} />)}</span>
      <span className={`h-2 w-4 rounded-[2px] border ${dark ? "border-white" : "border-[#010110]"} p-[1px]`}><span className={`block h-full w-3/4 rounded-[1px] ${dark ? "bg-white" : "bg-[#010110]"}`} /></span>
    </span>
  </div>
);

const TabBar = ({ items, active = 0 }: { items: React.ComponentType<{ className?: string }>[]; active?: number }) => (
  <div className="absolute inset-x-3 bottom-3 flex items-center justify-around rounded-2xl bg-white/95 py-2 shadow-[0_6px_16px_-8px_rgba(0,0,0,0.25)]">
    {items.map((I, i) => (
      <span key={i} className={`flex h-7 w-7 items-center justify-center rounded-full ${i === active ? "bg-[#144a58] text-white" : "text-[#9aa5ad]"}`}>
        <I className="h-3.5 w-3.5" />
      </span>
    ))}
  </div>
);

/** Booking / travel app home screen. */
export function BookingScreen() {
  return (
    <div className="relative aspect-[9/19] w-full overflow-hidden bg-gradient-to-b from-[#e8f4fb] to-white text-[#010110]">
      <Status />
      <div className="px-4 pt-6">
        <p className="text-[9px] text-[#45545e]">Good morning</p>
        <p className="text-[13px] font-bold leading-tight">Where to next?</p>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-sm">
          <Search className="h-3 w-3 text-[#9aa5ad]" />
          <span className="text-[9px] text-[#9aa5ad]">Search stays, cities…</span>
        </div>
        <div className="mt-3 flex gap-1.5">
          {["Today", "Fri 12", "Sat 13"].map((d, i) => (
            <span key={d} className={`rounded-full px-2.5 py-1 text-[8px] font-semibold ${i === 0 ? "bg-[#010110] text-white" : "bg-white text-[#45545e]"}`}>{d}</span>
          ))}
        </div>
        <div className="mt-3 overflow-hidden rounded-2xl bg-white shadow-[0_8px_20px_-12px_rgba(0,0,0,0.3)]">
          <div className="relative h-24 bg-gradient-to-br from-[#8fc2db] via-[#cbe7f6] to-[#f1c26e]">
            <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-[#4c8ca5]/50 to-transparent" />
            <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-white/90"><Heart className="h-2.5 w-2.5 text-[#e5484d]" /></span>
          </div>
          <div className="p-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold">Lakeview Resort</p>
              <span className="flex items-center gap-0.5 text-[8px] font-semibold"><Star className="h-2.5 w-2.5 fill-[#f1c26e] text-[#f1c26e]" />4.8</span>
            </div>
            <p className="mt-0.5 flex items-center gap-0.5 text-[8px] text-[#45545e]"><MapPin className="h-2 w-2" />Hyderabad</p>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-[10px] font-bold">₹3,200<span className="font-normal text-[#45545e]">/night</span></p>
              <span className="rounded-full bg-[#010110] px-2.5 py-1 text-[8px] font-semibold text-white">Book now</span>
            </div>
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-white p-2 shadow-sm">
          <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#f1c26e] to-[#fbe6cc]" />
          <div className="flex-1"><p className="text-[9px] font-bold">City Suites</p><p className="text-[8px] text-[#45545e]">2 nights · 2 guests</p></div>
          <span className="text-[9px] font-bold">₹5,900</span>
        </div>
      </div>
      <TabBar items={[Home, Search, CalendarDays, User]} />
    </div>
  );
}

/** Business analytics dashboard screen. */
export function DashboardScreen() {
  const bars = [38, 52, 44, 66, 58, 80, 72];
  return (
    <div className="relative aspect-[9/19] w-full overflow-hidden bg-[#0d1b22] text-white">
      <Status dark />
      <div className="px-4 pt-6">
        <div className="flex items-center justify-between">
          <div><p className="text-[9px] text-white/60">Overview</p><p className="text-[13px] font-bold">Sales today</p></div>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10"><Bell className="h-3 w-3" /></span>
        </div>
        <div className="mt-3 rounded-2xl bg-gradient-to-br from-[#144a58] to-[#0f2f38] p-3">
          <p className="text-[8px] text-white/60">Revenue</p>
          <div className="flex items-end justify-between">
            <p className="text-[16px] font-bold">₹1,24,500</p>
            <span className="flex items-center gap-0.5 rounded-full bg-emerald-400/20 px-1.5 py-0.5 text-[8px] font-semibold text-emerald-300"><TrendingUp className="h-2.5 w-2.5" />12%</span>
          </div>
          <div className="mt-3 flex h-14 items-end gap-1.5">
            {bars.map((h, i) => <span key={i} className={`flex-1 rounded-t ${i === 5 ? "bg-[#f1c26e]" : "bg-[#8fc2db]/70"}`} style={{ height: `${h}%` }} />)}
          </div>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {[[ShoppingBag, "Orders", "248"], [Package, "Shipped", "196"]].map(([I, l, v]: any) => (
            <div key={l} className="rounded-xl bg-white/5 p-2.5">
              <I className="h-3 w-3 text-[#8fc2db]" />
              <p className="mt-1.5 text-[12px] font-bold">{v}</p>
              <p className="text-[8px] text-white/60">{l}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[9px] font-semibold text-white/70">Recent orders</p>
        {["#1042 · Paid", "#1041 · Packed"].map((o, i) => (
          <div key={o} className="mt-1.5 flex items-center gap-2 rounded-xl bg-white/5 p-2">
            <span className={`h-6 w-6 rounded-lg ${i ? "bg-[#f1c26e]/80" : "bg-[#8fc2db]/80"}`} />
            <p className="flex-1 text-[9px]">{o}</p>
            <span className="text-[9px] font-bold">₹{i ? "2,450" : "1,180"}</span>
          </div>
        ))}
      </div>
      <TabBar items={[Home, BarChart3, ShoppingBag, User]} active={1} />
    </div>
  );
}

/** Renders a screen at a fixed 270px design width and scales it to the phone frame. */
export function ScaledScreen({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / 270));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative aspect-[9/19] w-full overflow-hidden">
      <div className="absolute left-0 top-0 w-[270px] origin-top-left" style={{ transform: `scale(${k})` }}>{children}</div>
    </div>
  );
}

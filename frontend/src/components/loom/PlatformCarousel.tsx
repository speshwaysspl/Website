// "Our Platform Solutions": centre card in focus, neighbours faded, arrows + dots + swipe + keyboard.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";

// Platform types Speshway has delivered (see the Projects page).
const PLATFORMS = [
  { title: "Hotel Booking Platform", text: "Room booking, availability and front-desk operations for hotels and resorts.", points: ["Online room booking", "Live availability", "Guest management", "Billing & invoices"], tint: "from-[#e3f2fa] to-white" },
  { title: "Tour & Travel Platform", text: "Packages, itineraries and bookings for travel agencies.", points: ["Tour packages", "Itinerary planner", "Online payments", "Customer dashboard"], tint: "from-[#fbe6cc] to-white" },
  { title: "Bus Booking Platform", text: "Route search, seat selection and ticketing for bus operators.", points: ["Route & seat selection", "E-tickets", "Operator panel", "Booking reports"], tint: "from-[#dcefe9] to-white" },
  { title: "E-commerce Platform", text: "Online stores and multi-vendor marketplaces with full order flow.", points: ["Product catalogue", "Cart & checkout", "Order tracking", "Vendor dashboards"], tint: "from-[#e8e3f7] to-white" },
  { title: "Food Delivery Platform", text: "Ordering and delivery for restaurants and cloud kitchens.", points: ["Restaurant menus", "Real-time order tracking", "Delivery partner app", "Ratings & reviews"], tint: "from-[#fde8df] to-white" },
  { title: "Hospital Management System", text: "Patients, appointments and records for clinics and hospitals.", points: ["Appointments", "Patient records", "Billing", "Doctor dashboards"], tint: "from-[#e3f2fa] to-white" },
  { title: "HR & Payroll Software", text: "Attendance, leave and payroll in one system.", points: ["Attendance & leave", "Automated payroll", "Employee self-service", "HR reports"], tint: "from-[#fbe6cc] to-white" },
  { title: "Learning Management System", text: "Courses, students and progress for training and education.", points: ["Course builder", "Student progress", "Quizzes & certificates", "Admin analytics"], tint: "from-[#dcefe9] to-white" },
  { title: "Fleet & Rental Platform", text: "Vehicle tracking, rentals and fleet operations.", points: ["Vehicle tracking", "Bookings & rentals", "Driver management", "Maintenance logs"], tint: "from-[#e8e3f7] to-white" },
];

export default function PlatformCarousel() {
  const reduce = useReducedMotion();
  const n = PLATFORMS.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<number | null>(null);
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);

  // Gentle autoplay, paused on hover/focus and under reduced motion.
  useEffect(() => {
    if (reduce || paused) return;
    const t = setInterval(() => go(1), 5000);
    return () => clearInterval(t);
  }, [reduce, paused, go]);

  const offset = (k: number) => {
    let d = k - i;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  return (
    <section aria-labelledby="platforms-title" className="overflow-hidden py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
        <h2 id="platforms-title" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold">Our Platform Solutions</h2>
        <p className="mt-3 text-lg text-[hsl(var(--ink-soft))]">End-to-end app and web development for every industry.</p>
      </div>

      <div
        className="relative mx-auto mt-12 h-[440px] max-w-6xl"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Platform solutions"
      >
        {PLATFORMS.map((p, k) => {
          const d = offset(k);
          const active = d === 0;
          const visible = Math.abs(d) <= 1;
          return (
            <motion.article
              key={p.title}
              aria-hidden={!active}
              className={`absolute left-1/2 top-0 w-[min(340px,82vw)] rounded-2xl border bg-gradient-to-br p-6 text-left ${p.tint} ${
                active ? "border-[hsl(var(--ink)/0.12)] shadow-[0_30px_60px_-30px_rgba(1,1,16,0.35)]" : "border-[hsl(var(--thread))]"
              }`}
              initial={false}
              animate={{
                x: `calc(-50% + ${d * 115}%)`,
                scale: active ? 1 : 0.88,
                opacity: visible ? (active ? 1 : 0.4) : 0,
                zIndex: active ? 2 : 1,
              }}
              transition={{ duration: reduce ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
              style={{ pointerEvents: visible ? "auto" : "none" }}
              onClick={() => !active && go(d)}
            >
              <h3 className="text-xl font-bold">{p.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[hsl(var(--ink-soft))]">{p.text}</p>
              <ul className="mt-5 space-y-2.5">
                {p.points.map((pt) => (
                  <li key={pt} className="flex items-center gap-2.5 text-[15px]"><Check className="h-4 w-4 shrink-0 text-[hsl(var(--indigo))]" aria-hidden="true" />{pt}</li>
                ))}
              </ul>
              <Link
                to="/contact"
                tabIndex={active ? 0 : -1}
                className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-b from-[#292929] to-[#111] text-sm font-semibold uppercase tracking-wide text-white transition-opacity hover:opacity-90"
              >
                Book free consultation
              </Link>
            </motion.article>
          );
        })}

        <button type="button" onClick={() => go(-1)} aria-label="Previous platform" className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[hsl(var(--thread))] bg-white shadow-sm transition hover:bg-[hsl(var(--sky-soft))] sm:left-6">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next platform" className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[hsl(var(--thread))] bg-white shadow-sm transition hover:bg-[hsl(var(--sky-soft))] sm:right-6">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 flex justify-center gap-2" role="tablist" aria-label="Choose platform">
        {PLATFORMS.map((p, k) => (
          <button
            key={p.title}
            type="button"
            role="tab"
            aria-selected={k === i}
            aria-label={p.title}
            onClick={() => setI(k)}
            className={`h-2 rounded-full transition-all ${k === i ? "w-6 bg-[#111]" : "w-2 bg-[hsl(var(--thread))] hover:bg-[hsl(var(--ink-soft))]"}`}
          />
        ))}
      </div>
    </section>
  );
}

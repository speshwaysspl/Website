// "Why choose Speshway?": factual reasons only (no invented metrics).
import { motion, useReducedMotion } from "motion/react";
import { Zap, Smartphone, Globe, LayoutDashboard, Rocket, ShoppingCart } from "lucide-react";

const REASONS = [
  { icon: Zap, title: "MVP Development", text: "Launch a working first version quickly with a clear, proven development process." },
  { icon: Smartphone, title: "Mobile Apps", text: "Android and iOS apps built with Flutter for smooth performance." },
  { icon: Globe, title: "Web Applications", text: "Responsive websites with admin panels and user dashboards." },
  { icon: LayoutDashboard, title: "Admin Panels", text: "Powerful dashboards to manage your business operations." },
  { icon: Rocket, title: "Food Delivery Apps", text: "Customer, restaurant and delivery partner apps, ready to customise for your brand." },
  { icon: ShoppingCart, title: "E-commerce Solutions", text: "Complete online stores with payment and shipping integration." },
];

export default function WhyChoose() {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="why-title" className="py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <h2 id="why-title" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-tight">Why choose Speshway?</h2>
          <p className="mx-auto mt-3 max-w-[46ch] text-lg text-[hsl(var(--ink-soft))]">From first conversation to a live app or website, and support after launch.</p>
        </div>
        <ul className="mt-10 sm:mt-12 grid gap-3 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map(({ icon: Icon, title, text }, k) => (
            <motion.li
              key={title}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: (k % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 sm:p-6 transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(1,1,16,0.3)]"
            >
              <span className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-[#111] text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 sm:mt-6 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[hsl(var(--ink-soft))]">{text}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

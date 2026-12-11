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

const EASE = [0.16, 1, 0.3, 1] as const;

export default function WhyChoose() {
  const reduce = useReducedMotion();
  const words = "Why choose Speshway?".split(" ");
  return (
    <section aria-labelledby="why-title" className="py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <h2 id="why-title" aria-label="Why choose Speshway?" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-tight">
            {words.map((w, i) => (
              <span key={w} aria-hidden="true" className="inline-block overflow-hidden pb-1 align-bottom">
                <motion.span
                  className="inline-block"
                  initial={reduce ? false : { y: "105%" }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.7, delay: i * 0.07, ease: EASE }}
                >
                  {w}{i < words.length - 1 ? "\u00a0" : ""}
                </motion.span>
              </span>
            ))}
          </h2>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
            className="mx-auto mt-3 max-w-[46ch] text-lg text-[hsl(var(--ink-soft))]"
          >
            From first conversation to a live app or website, and support after launch.
          </motion.p>
        </div>
        <ul className="mt-10 sm:mt-12 grid gap-3 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map(({ icon: Icon, title, text }, k) => {
            const delay = reduce ? 0 : (k % 3) * 0.1 + Math.floor(k / 3) * 0.05;
            return (
              <motion.li
                key={title}
                initial={reduce ? false : { opacity: 0, y: 28, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay, ease: EASE }}
                className="group relative overflow-hidden rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 sm:p-6 transition-[box-shadow,transform,border-color] duration-300 hover:-translate-y-1 hover:border-[hsl(var(--indigo)/0.25)] hover:shadow-[0_22px_44px_-26px_rgba(1,1,16,0.35)] motion-reduce:hover:translate-y-0"
              >
                {/* Accent line that sweeps in on reveal, and a soft wash on hover */}
                <motion.span
                  aria-hidden="true"
                  initial={reduce ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.8, delay: delay + 0.25, ease: EASE }}
                  className="absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-[hsl(var(--indigo))] to-[hsl(var(--sky))]"
                />
                <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[hsl(var(--sky))] opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-50" />

                <motion.span
                  initial={reduce ? false : { scale: 0.4, rotate: -20, opacity: 0 }}
                  whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.55, delay: delay + 0.15, ease: [0.34, 1.56, 0.64, 1] }}
                  className="relative flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-[#111] text-white transition-colors duration-300 group-hover:bg-[hsl(var(--indigo))]"
                >
                  <Icon className="h-5 w-5 transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-rotate-12 group-hover:scale-110 motion-reduce:transform-none" aria-hidden="true" />
                </motion.span>
                <h3 className="relative mt-4 sm:mt-6 text-lg font-bold">{title}</h3>
                <p className="relative mt-2 text-[15px] leading-relaxed text-[hsl(var(--ink-soft))]">{text}</p>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

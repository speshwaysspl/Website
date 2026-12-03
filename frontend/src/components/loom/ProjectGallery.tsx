// Project photo gallery: cover + uploaded screenshots in one browser-framed viewer,
// with thumbnails, arrows, swipe, keyboard, and a fullscreen lightbox.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/utils";

export default function ProjectGallery({ images, name, url }: { images: string[]; name: string; url?: string }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [open, setOpen] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = images.length;

  const go = useCallback((d: number) => {
    setDir(d);
    setI((v) => (v + d + n) % n);
  }, [n]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    (window as any).lenis?.stop();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      (window as any).lenis?.start();
    };
  }, [open, go]);

  if (n === 0) return null;

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => (touchX.current = e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      touchX.current = null;
    },
  };

  const slide = {
    initial: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * 40 }),
    animate: { opacity: 1, x: 0 },
    exit: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * -40 }),
  };

  const Arrow = ({ d, className = "" }: { d: 1 | -1; className?: string }) => (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); go(d); }}
      aria-label={d < 0 ? "Previous image" : "Next image"}
      className={`flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#010110] shadow-md transition hover:bg-white ${className}`}
    >
      {d < 0 ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
    </button>
  );

  return (
    <div className="mt-8 rounded-t-2xl border border-b-0 border-white/80 bg-white/80 p-2 pb-0">
      <div className="flex items-center gap-1.5 px-2 pb-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" aria-hidden="true" />
        {url && <span className="ml-3 truncate text-xs text-[#45545e]">{url.replace(/^https?:\/\//, "")}</span>}
        {n > 1 && <span className="tabular ml-auto text-xs text-[#45545e]">{i + 1} / {n}</span>}
      </div>

      {/* Main viewer */}
      <div className="group relative overflow-hidden rounded-t-lg bg-white" {...swipe}>
        <button type="button" onClick={() => setOpen(true)} className="block w-full cursor-zoom-in" aria-label={`Enlarge image ${i + 1} of ${n}`}>
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.img
              key={images[i]}
              src={getOptimizedImageUrl(images[i])}
              alt={`${name}, image ${i + 1} of ${n}`}
              custom={dir}
              variants={slide}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-h-[70svh] w-full object-contain"
            />
          </AnimatePresence>
        </button>
        <span className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
          <Expand className="h-3.5 w-3.5" aria-hidden="true" /> View full size
        </span>
        {n > 1 && (
          <>
            <Arrow d={-1} className="absolute left-3 top-1/2 -translate-y-1/2 sm:opacity-0 sm:group-hover:opacity-100" />
            <Arrow d={1} className="absolute right-3 top-1/2 -translate-y-1/2 sm:opacity-0 sm:group-hover:opacity-100" />
          </>
        )}
      </div>

      {/* Thumbnails */}
      {n > 1 && (
        <ul className="flex gap-2 overflow-x-auto bg-white px-1 py-2 [scrollbar-width:none]" aria-label="Project images">
          {images.map((src, k) => (
            <li key={src + k} className="shrink-0">
              <button
                type="button"
                onClick={() => { setDir(k > i ? 1 : -1); setI(k); }}
                aria-label={`Show image ${k + 1}`}
                aria-current={k === i}
                className={`block overflow-hidden rounded-lg border-2 transition ${k === i ? "border-[#010110]" : "border-transparent opacity-60 hover:opacity-100"}`}
              >
                <img src={getOptimizedImageUrl(src)} alt="" loading="lazy" className="h-14 w-24 object-cover sm:h-16 sm:w-28" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Lightbox */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`${name} images`}
                className="fixed inset-0 z-[100] flex flex-col bg-[#010110]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
                {...swipe}
              >
                <div className="flex items-center justify-between p-4 text-white">
                  <span className="tabular text-sm">{name} · {i + 1} / {n}</span>
                  <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="relative flex flex-1 items-center justify-center px-4 pb-6" onClick={(e) => e.stopPropagation()}>
                  <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                    <motion.img
                      key={images[i] + "-lb"}
                      src={getOptimizedImageUrl(images[i])}
                      alt={`${name}, image ${i + 1} of ${n}`}
                      custom={dir}
                      variants={slide}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="max-h-full max-w-full rounded-lg object-contain"
                    />
                  </AnimatePresence>
                  {n > 1 && (
                    <>
                      <Arrow d={-1} className="absolute left-4 top-1/2 -translate-y-1/2" />
                      <Arrow d={1} className="absolute right-4 top-1/2 -translate-y-1/2" />
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

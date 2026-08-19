import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { getOptimizedImageUrl } from "@/lib/utils";
import { Helmet } from "react-helmet-async";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeft,
  ExternalLink,
  Compass,
  ListChecks,
  LayoutGrid,
  Cpu,
  Images,
} from "lucide-react";
import { getTechIcon } from "@/lib/tech-icons";
import { getFeatureIcon } from "@/lib/feature-icons";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext, type CarouselApi } from "@/components/ui/carousel";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [screenApi, setScreenApi] = useState<CarouselApi>();
  const [screenIndex, setScreenIndex] = useState(0);

  useEffect(() => {
    if (!screenApi) return;
    setScreenIndex(screenApi.selectedScrollSnap());
    const onSelect = () => setScreenIndex(screenApi.selectedScrollSnap());
    screenApi.on("select", onSelect);
    return () => {
      screenApi.off("select", onSelect);
    };
  }, [screenApi]);

  // Scroll to top on load
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as any });
  }, [id]);

  // Deliberately no fallback-content lookup here: this used to match ids
  // like "default-1".."default-4" against a hardcoded demo-project object
  // and render it as if real, which meant fabricated case-study content
  // was publicly reachable and indexable. A genuinely unknown id should
  // show a real error/noindex state instead (see the `error` branch below).
  const { data: project, isLoading, error } = useQuery({
    queryKey: ['portfolio', id],
    queryFn: () => api.get(`/portfolios/${id}`).then(res => res.data),
    enabled: !!id,
  });

  // If this page was reached via a legacy /projects/<id> link but the
  // project now has a canonical slug, swap the URL without a full reload
  // (the server also 301s direct hits on the old URL — see backend/index.js).
  useEffect(() => {
    if (project?.slug && id && project.slug !== id) {
      navigate(`/projects/${project.slug}`, { replace: true });
    }
  }, [project?.slug, id, navigate]);

  // Parallax Hero Banner Scroll
  const bannerRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const physicsScrollY = useSpring(scrollY, { stiffness: 80, damping: 25, restDelta: 0.001 });

  const bannerY = useTransform(physicsScrollY, [0, 600], [0, 180]);
  const bannerOpacity = useTransform(physicsScrollY, [0, 400], [1, 0.2]);
  const bannerScale = useTransform(physicsScrollY, [0, 600], [1, 1.15]);

  // GSAP scroll-driven reveals for the redesigned sections
  useGSAP(() => {
    if (!project) return;

    const fadeUpSections = gsap.utils.toArray<HTMLElement>("[data-reveal-section]");
    fadeUpSections.forEach((section) => {
      gsap.from(section, {
        opacity: 0,
        y: 50,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          toggleActions: "play none none reverse",
        },
      });
    });

    ScrollTrigger.batch("[data-reveal-item]", {
      start: "top 90%",
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          duration: 0.7,
          ease: "power3.out",
          overwrite: true,
        }),
      onLeaveBack: (batch) =>
        gsap.set(batch, { opacity: 0, y: 30, overwrite: true }),
    });
    gsap.set("[data-reveal-item]", { opacity: 0, y: 30 });

    const stepLine = document.querySelector("[data-step-line]");
    if (stepLine) {
      gsap.fromTo(
        stepLine,
        { scaleX: 0 },
        {
          scaleX: 1,
          transformOrigin: "left center",
          ease: "none",
          scrollTrigger: {
            trigger: "[data-step-container]",
            start: "top 75%",
            end: "bottom 60%",
            scrub: 1,
          },
        }
      );
    }

    ScrollTrigger.refresh();
  }, { dependencies: [project?._id], scope: pageRef });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#030712] flex flex-col justify-between">
        <div className="flex-grow flex items-center justify-center py-32">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-indigo-400 font-extrabold text-sm uppercase tracking-widest animate-pulse">Loading Case Study...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="min-h-screen bg-[#030712] flex flex-col justify-between">
        <Helmet>
          <title>Project Not Found | Speshway Solutions</title>
          <meta name="robots" content="noindex, nofollow" />
          <link rel="canonical" href="https://speshway.com/projects" />
        </Helmet>
        <div className="flex-grow flex items-center justify-center py-32">
          <div className="text-center max-w-md p-8 rounded-3xl border border-red-500/20 bg-red-500/5 backdrop-blur-md">
            <p className="text-red-400 font-bold mb-4">Error loading project. It may have been deleted or the link is invalid.</p>
            <Button onClick={() => navigate("/projects")} className="bg-indigo-500 hover:bg-indigo-600 text-white">Back to Projects</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const projectImage = project?.image?.url || "https://images.unsplash.com/photo-1618761714954-0b8cd0026356?auto=format&fit=crop&q=80&w=800";

  return (
    <div ref={pageRef} className="min-h-screen bg-[#030712] text-foreground selection:bg-indigo-500/30 overflow-hidden relative">
      <Helmet>
        <title>{project?.title} | Speshway Solutions Portfolio</title>
        <meta name="description" content={project?.description} />
        <link rel="canonical" href={`https://speshway.com/projects/${project?.slug || id}`} />
      </Helmet>

      {/* Floating Action Header Bar */}
      <div className="absolute top-10 left-4 sm:left-10 z-40">
        <button
          onClick={() => navigate("/projects")}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gray-950/80 border border-white/10 hover:border-indigo-500/30 text-xs font-bold text-gray-300 hover:text-indigo-400 backdrop-blur-xl transition-all shadow-2xl group hover:-translate-y-0.5"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to projects
        </button>
      </div>

      {/* ===================== 1. HEADER — full-width hero banner, centered ===================== */}
      <section className="relative h-screen w-full overflow-hidden flex items-center justify-center text-center" ref={bannerRef}>
        <motion.div
          style={{ y: bannerY, opacity: bannerOpacity, scale: bannerScale }}
          className="absolute inset-0 z-0 origin-bottom"
        >
          <img
            src={getOptimizedImageUrl(projectImage)}
            alt={project?.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/60 via-[#030712]/70 to-[#030712] z-10" />
        </motion.div>

        <div className="container mx-auto px-4 sm:px-8 max-w-4xl relative z-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center space-y-6"
          >
            {!project?.hideTitle && (
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-tight tracking-tighter">
                {project?.title}
              </h1>
            )}
          </motion.div>
        </div>
      </section>

      {/* ===================== 2. ABOUT — centered band ===================== */}
      <section className="py-20 md:py-24 relative z-10 border-b border-white/5 bg-white/[0.015]" data-reveal-section>
        <div className="container mx-auto px-4 sm:px-8 max-w-4xl text-center space-y-6">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center justify-center gap-2">
            <Compass className="w-4 h-4 text-indigo-400" />
            About {project?.title}
          </h2>
          <div className="h-0.5 w-16 mx-auto bg-gradient-to-r from-indigo-500 to-teal-400" />
          <p className="text-gray-300 text-base sm:text-lg leading-relaxed font-medium">
            {project?.description}
          </p>
          {project?.demoUrl && (
            <Button
              className="bg-indigo-500 hover:bg-indigo-600 text-white font-extrabold px-8 py-6 rounded-2xl transition-all shadow-[0_0_30px_rgba(99,102,241,0.35)] hover:-translate-y-0.5"
              onClick={() => window.open(project.demoUrl, '_blank')}
            >
              <ExternalLink size={16} className="mr-2 shrink-0" />
              View Live Deployment
            </Button>
          )}
        </div>
      </section>

      {/* ===================== 3. HOW IT WORKS — centered band ===================== */}
      {project?.howItWorks && project.howItWorks.length > 0 && (
        <section className="py-20 md:py-24 relative z-10 border-b border-white/5" data-reveal-section>
          <div className="container mx-auto px-4 sm:px-8 max-w-6xl">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center justify-center gap-2">
                <ListChecks className="w-4 h-4 text-indigo-400" />
                How It Works
              </h2>
              <div className="h-0.5 w-16 mx-auto bg-gradient-to-r from-indigo-500 to-teal-400" />
              <p className="text-gray-400 text-sm sm:text-base pt-2">
                A simple, guided flow from first touchpoint to final outcome.
              </p>
            </div>

            <div className="relative" data-step-container>
              <div className="hidden md:block absolute top-6 left-0 right-0 h-px bg-white/10">
                <div data-step-line className="h-full bg-gradient-to-r from-indigo-500 to-teal-400" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-6">
                {project.howItWorks.map((step: any, idx: number) => (
                  <div key={idx} data-reveal-item className="relative text-center space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-full bg-indigo-500 text-white font-black flex items-center justify-center text-lg shadow-[0_0_25px_rgba(99,102,241,0.45)] relative z-10">
                      {idx + 1}
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold text-white">{step.title}</h3>
                    <p className="text-xs sm:text-sm text-gray-400 leading-relaxed max-w-[220px] mx-auto">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===================== 4. APP FEATURES — centered band ===================== */}
      {project?.appFeatures && project.appFeatures.length > 0 && (
        <section className="py-20 md:py-24 relative z-10 border-b border-white/5 bg-white/[0.015]" data-reveal-section>
          <div className="container mx-auto px-4 sm:px-8 max-w-6xl">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center justify-center gap-2">
                <LayoutGrid className="w-4 h-4 text-indigo-400" />
                App Features
              </h2>
              <div className="h-0.5 w-16 mx-auto bg-gradient-to-r from-indigo-500 to-teal-400" />
              <p className="text-gray-400 text-sm sm:text-base pt-2">
                Powerful capabilities engineered for a fast, reliable, and delightful experience.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {project.appFeatures.map((feature: any, idx: number) => {
                const FeatureIcon = getFeatureIcon(feature.icon);
                return (
                  <div
                    key={idx}
                    data-reveal-item
                    className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/30 hover:-translate-y-1 transition-all duration-300 text-center flex flex-col items-center gap-3 group"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center group-hover:bg-indigo-500/20 transition-colors">
                      <FeatureIcon className="w-5 h-5 text-indigo-400" />
                    </div>
                    <h3 className="text-sm font-extrabold text-white">{feature.title}</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ===================== 5. TECHNOLOGIES — centered, dark band ===================== */}
      {project?.technologies && project.technologies.length > 0 && (
        <section className="py-20 md:py-24 relative z-10 border-b border-white/5 bg-[#030712]" data-reveal-section>
          <div className="container mx-auto px-4 sm:px-8 max-w-5xl">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center justify-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-400" />
                Technologies We Use
              </h2>
              <div className="h-0.5 w-16 mx-auto bg-gradient-to-r from-indigo-500 to-teal-400" />
              <p className="text-gray-400 text-sm sm:text-base pt-2">
                Built using a powerful blend of technologies ensuring speed, reliability, and scalability.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              {project.technologies.map((tech: string, idx: number) => {
                const TechIcon = getTechIcon(tech);
                return (
                  <div
                    key={idx}
                    data-reveal-item
                    className="flex flex-col items-center justify-center gap-3 w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/30 hover:bg-indigo-500/10 hover:-translate-y-1 transition-all duration-300"
                  >
                    <TechIcon className="w-7 h-7 text-indigo-400" />
                    <span className="text-[11px] sm:text-xs text-gray-200 font-bold uppercase tracking-wider text-center px-2">
                      {tech}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ===================== 6. APP SCREENS — centered gallery ===================== */}
      {project?.screenshots && project.screenshots.length > 0 && (
        <section className="py-20 md:py-24 relative z-10 bg-white/[0.015]" data-reveal-section>
          <div className="container mx-auto px-4 sm:px-8 max-w-6xl">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center justify-center gap-2">
                <Images className="w-4 h-4 text-indigo-400" />
                App Screens
              </h2>
              <div className="h-0.5 w-16 mx-auto bg-gradient-to-r from-indigo-500 to-teal-400" />
            </div>

            <Carousel
              setApi={setScreenApi}
              opts={{ align: "center", loop: project.screenshots.length > 1 }}
              className={project?.projectType === 'website' ? "w-full" : "w-full max-w-xs sm:max-w-sm mx-auto"}
            >
              <CarouselContent>
                {project.screenshots.map((scr: any, idx: number) => (
                  <CarouselItem key={idx} data-reveal-item>
                    <div
                      className={
                        project?.projectType === 'website'
                          ? "aspect-video rounded-2xl overflow-hidden border border-white/10 bg-black/40 backdrop-blur-md shadow-2xl relative group/item flex items-center justify-center"
                          : "aspect-[9/19] rounded-[2.5rem] overflow-hidden border-4 border-white/10 bg-black/40 backdrop-blur-md shadow-2xl relative group/item flex items-center justify-center"
                      }
                    >
                      <img
                        src={getOptimizedImageUrl(scr.url)}
                        alt={`Screenshot ${idx + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>

              {project.screenshots.length > 1 && (
                <>
                  <div className="flex justify-center gap-3 mt-6">
                    <CarouselPrevious className="static translate-y-0 bg-white/[0.02] hover:bg-white/[0.06] border-white/10 text-gray-300 hover:text-white" />
                    <CarouselNext className="static translate-y-0 bg-white/[0.02] hover:bg-white/[0.06] border-white/10 text-gray-300 hover:text-white" />
                  </div>
                  <div className="flex justify-center gap-2 mt-4">
                    {project.screenshots.map((_: any, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => screenApi?.scrollTo(idx)}
                        aria-label={`Go to screenshot ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all ${idx === screenIndex ? 'w-6 bg-indigo-400' : 'w-1.5 bg-white/20 hover:bg-white/40'}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </Carousel>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default ProjectDetails;

"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { chaptersFor } from "./chapters";
import { useT } from "@/lib/i18n/client";
import { STATIONS } from "@/lib/three/stations";
import { SECTION_COUNT, setSectionProgress, story, subscribeActive } from "@/lib/three/story";

const StoryCanvas = dynamic(() => import("@/components/three/StoryCanvas"), { ssr: false });

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Section heights in viewport units: the longer, the slower the chapter plays. */
const HEIGHTS = [200, 320, 320, 320, 320, 240];

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function ScrollStory() {
  const wrapper = useRef<HTMLDivElement>(null);
  const sections = useRef<(HTMLElement | null)[]>([]);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [running, setRunning] = useState(true);
  const [active, setActive] = useState(0);
  const { t, locale } = useT();
  const CHAPTERS = chaptersFor(locale);

  // Environment checks (client only).
  useIsoLayoutEffect(() => {
    story.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    story.compact = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
    setWebgl(hasWebGL());
  }, []);

  // Scroll → story state.
  useIsoLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      sections.current.forEach((el, i) => {
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            setSectionProgress(i, self.progress);
            el.style.setProperty("--p", self.progress.toFixed(4));
          },
          onRefresh: (self) => {
            setSectionProgress(i, self.progress);
            el.style.setProperty("--p", self.progress.toFixed(4));
          },
        });
      });

      // The hero bloom opens once on arrival.
      if (story.reducedMotion) story.intro = 1;
      else gsap.fromTo(story, { intro: 0.05 }, { intro: 1, duration: 3.4, ease: "power2.out", delay: 0.35 });
    }, wrapper);
    return () => ctx.revert();
  }, []);

  // Pointer parallax.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      story.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      story.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Stop rendering once the story has scrolled out of view.
  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting), {
      rootMargin: "0px 0px 0px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => subscribeActive(setActive), []);

  const dark = STATIONS[active]?.dark;

  return (
    <div ref={wrapper} className="relative">
      {/* Fixed 3D backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        {webgl === false ? (
          <div className="story-fallback h-full w-full" />
        ) : webgl ? (
          <CanvasBoundary fallback={<div className="story-fallback h-full w-full" />}>
            <StoryCanvas running={running} />
          </CanvasBoundary>
        ) : (
          <div className="h-full w-full bg-ivory" />
        )}
      </div>

      {/* Chapter index */}
      <nav
        aria-label={t.home.chaptersNav}
        className={`fixed bottom-8 right-5 z-20 hidden flex-col items-end gap-2 transition-opacity duration-700 md:flex md:right-10 ${
          running && active > 0 && active < SECTION_COUNT - 1 ? "opacity-100" : "opacity-0"
        } ${dark ? "text-ivory" : "text-charcoal"}`}
      >
        {CHAPTERS.map((c, i) => (
          <button
            key={c.number}
            type="button"
            onClick={() =>
              sections.current[i + 1]?.scrollIntoView({ behavior: story.reducedMotion ? "auto" : "smooth" })
            }
            className={`eyebrow flex items-center gap-3 transition-opacity duration-500 ${
              active === i + 1 ? "opacity-100" : "opacity-35 hover:opacity-70"
            }`}
          >
            {c.eyebrow.replace(" Flowers", "").replace(" Çiçekler", "")}
            <span
              className={`block h-px transition-all duration-700 ${active === i + 1 ? "w-10" : "w-4"} bg-current`}
            />
          </button>
        ))}
      </nav>

      {/* ───────────── Hero ───────────── */}
      <section
        data-story
        ref={(el) => void (sections.current[0] = el)}
        style={{ height: `${HEIGHTS[0]}vh` }}
        className="relative z-10"
        aria-labelledby="hero-title"
      >
        <div className="hero-copy sticky top-0 flex h-dvh items-end px-5 pb-[9vh] md:items-center md:px-10 md:pb-0">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] md:hidden"
            style={{ background: "linear-gradient(to top, #F8F5F0 50%, transparent)" }}
          />
          <div className="relative mx-auto w-full max-w-[1600px]">
            <div className="max-w-[44rem]">
              <p className="eyebrow rise text-burgundy" style={{ animationDelay: "0.2s" }}>
                {t.home.heroEyebrow}
              </p>
              <h1
                id="hero-title"
                className="rise mt-6 font-display text-[clamp(3.1rem,8.4vw,8.6rem)] font-normal leading-[0.9] tracking-[-0.02em]"
                style={{ animationDelay: "0.35s" }}
              >
                {t.home.heroTitle1} <br />
                <em className="font-editorial font-normal italic tracking-normal">{t.home.heroNever}</em> {t.home.heroTitle2}
              </h1>
              <p
                className="rise mt-7 max-w-md font-editorial text-[1.45rem] italic leading-snug text-charcoal/75 md:text-[1.65rem]"
                style={{ animationDelay: "0.55s" }}
              >
                {t.home.heroLead}
              </p>
              <div className="rise mt-10 flex flex-wrap gap-3" style={{ animationDelay: "0.75s" }}>
                <Link href="/shop" className="btn btn-solid">
                  {t.home.explore} <span className="btn-arrow">→</span>
                </Link>
                <Link href="/customize" className="btn btn-ghost bg-ivory/40 backdrop-blur-sm">
                  {t.home.create}
                </Link>
              </div>
            </div>
          </div>
          <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex">
            <span className="eyebrow text-charcoal/60">{t.home.scroll}</span>
            <span className="relative h-12 w-px overflow-hidden bg-charcoal/15">
              <span className="scroll-cue absolute inset-0 bg-charcoal" />
            </span>
          </div>
        </div>
      </section>

      {/* ───────────── Craft chapters ───────────── */}
      {CHAPTERS.map((c, i) => {
        const station = STATIONS[i + 1];
        const textRight = station.side === -1;
        return (
          <section
            data-story
            key={c.number}
            ref={(el) => void (sections.current[i + 1] = el)}
            style={{ height: `${HEIGHTS[i + 1]}vh` }}
            className={`relative z-10 ${station.dark ? "text-ivory" : "text-charcoal"}`}
            aria-labelledby={`chapter-${c.number}`}
          >
            <div className="sticky top-0 flex h-dvh items-end px-5 pb-[7vh] md:items-center md:px-10 md:pb-0">
              {/* Phones: soft scrim so copy stays legible over the scene */}
              <div
                aria-hidden
                className="story-copy pointer-events-none absolute inset-x-0 bottom-0 h-[58%] md:hidden"
                style={{ background: `linear-gradient(to top, ${station.background} 45%, transparent)` }}
              />
              <div className={`relative mx-auto flex w-full max-w-[1600px] ${textRight ? "md:justify-end" : ""}`}>
                <div className="story-copy w-full max-w-[30rem]">
                  <div className="flex items-baseline gap-5">
                    <span className="font-editorial text-[3.4rem] italic leading-none text-champagne md:text-[4.5rem]">
                      {c.number}
                    </span>
                    <span className={`eyebrow ${station.dark ? "text-ivory/70" : "text-burgundy"}`}>{c.eyebrow}</span>
                  </div>
                  <h2
                    id={`chapter-${c.number}`}
                    className="mt-5 font-display text-[clamp(2.3rem,4.6vw,4.4rem)] leading-[0.98] tracking-[-0.01em]"
                  >
                    {c.title} <em className="font-editorial italic">{c.accent}</em>
                  </h2>
                  <p
                    className={`mt-5 hidden text-[0.98rem] leading-relaxed sm:block ${station.dark ? "text-ivory/70" : "text-charcoal/70"}`}
                  >
                    {c.body}
                  </p>

                  {/* Production steps change as you scroll */}
                  <div className="relative mt-8 h-[5.5rem]">
                    <div
                      className={`hairline absolute inset-x-0 top-0 ${station.dark ? "text-ivory" : "text-charcoal"}`}
                    />
                    {c.steps.map((s, k) => (
                      <div
                        key={s.title}
                        className="story-step absolute inset-x-0 top-0 pt-4"
                        style={{
                          ["--a" as string]: 0.04 + k * 0.25,
                          ["--b" as string]: k === c.steps.length - 1 ? 0.8 : 0.27 + k * 0.25,
                        }}
                      >
                        <p className="eyebrow text-champagne">
                          {t.home.step} {k + 1} / {c.steps.length} — {s.title}
                        </p>
                        <p className="mt-2 font-editorial text-[1.3rem] italic leading-snug">{s.text}</p>
                      </div>
                    ))}
                  </div>

                  {c.note && (
                    <p className="mt-3 border-l border-champagne/60 pl-3 text-xs leading-relaxed text-ivory/60">
                      {c.note}
                    </p>
                  )}
                  <Link href={c.cta.href} className="link-line eyebrow mt-6 inline-block pb-1">
                    {c.cta.label} →
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* ───────────── Finale ───────────── */}
      <section
        data-story
        ref={(el) => void (sections.current[5] = el)}
        style={{ height: `${HEIGHTS[5]}vh` }}
        className="relative z-10"
        aria-labelledby="experience-title"
      >
        <div className="sticky top-0 flex h-dvh flex-col items-center justify-start px-5 pt-[calc(var(--header-h)+4vh)] text-center">
          <div className="story-copy">
            <p className="eyebrow text-burgundy">{t.home.experienceEyebrow}</p>
            <h2 id="experience-title" className="mt-5 font-display text-[clamp(2.5rem,6vw,5.6rem)] leading-[0.95]">
              {t.home.experience1}
              <br />
              <em className="font-editorial italic">{t.home.experience2}</em>
            </h2>
          </div>
        </div>
      </section>
    </div>
  );
}

/** If WebGL fails mid-way (lost context, driver issue), show the calm fallback instead of a blank page. */
class CanvasBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error("3D scene failed, showing fallback.", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

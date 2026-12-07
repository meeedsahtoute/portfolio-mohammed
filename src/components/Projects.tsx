"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { FiGithub, FiExternalLink } from "react-icons/fi";

export default function Projects() {
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const updateProjectBorders = () => {
    rafRef.current = null;
    const { x, y } = pointerRef.current;

    for (let i = 0; i < cardRefs.current.length; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mouse-x", `${(x - rect.left).toFixed(1)}px`);
      el.style.setProperty("--mouse-y", `${(y - rect.top).toFixed(1)}px`);
      el.style.setProperty("--border-opacity", "1");
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerRef.current.x = e.clientX;
    pointerRef.current.y = e.clientY;
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(updateProjectBorders);
    }
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    for (let i = 0; i < cardRefs.current.length; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      el.style.setProperty("--border-opacity", "0");
    }
  };

  return (
    <section
      id="projects"
      className="py-32 relative w-full max-w-6xl mx-auto px-6 z-10 flex flex-col items-center justify-center min-h-[60vh]"
    >
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-64 bg-neon-blue/10 blur-[120px] rounded-full pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="text-center mb-16 relative z-10"
      >
        <h2 className="text-5xl md:text-6xl font-black mb-6 tracking-tight">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-zinc-500">
            My Work
          </span>
        </h2>
        <p className="text-zinc-300 max-w-2xl mx-auto text-xl font-light leading-relaxed">
          I build scalable web applications and open-source tools. 
          All my code is available on my GitHub profile. Check it out below!
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.28, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="flex flex-col sm:flex-row gap-8 items-center justify-center relative z-10 w-full max-w-2xl"
      >
        {/* Button 1: View My Projects */}
        <div className="kinetic-scroll-item w-full sm:w-auto">
          <a
            ref={(el) => {
              cardRefs.current[0] = el;
            }}
            href="https://github.com/meeedsahtoute?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative w-full sm:w-auto flex items-center justify-center px-10 py-5 font-bold text-white transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] bg-transparent rounded-2xl overflow-hidden hover:-translate-y-[2px] active:scale-[0.97]"
          >
            {/* Base hairline border */}
            <div className="absolute inset-0 rounded-2xl p-[1px] bg-white/15">
              <div className="w-full h-full bg-[#0a0a0f] rounded-[15px]" />
            </div>

            {/* 1px Specular Reactive Border Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl p-[1px] transition-opacity duration-200"
              style={{
                opacity: "var(--border-opacity, 0)",
                background:
                  "radial-gradient(240px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), rgba(34, 211, 238, 0.9), rgba(192, 132, 252, 0.6) 45%, transparent 72%)",
              }}
            >
              <div className="w-full h-full bg-[#0a0a0f] rounded-[15px]" />
            </div>

            <span className="relative z-10 flex items-center gap-3 text-lg font-semibold tracking-wide text-zinc-100 group-hover:text-white">
              <FiExternalLink className="text-neon-blue group-hover:scale-110 transition-transform duration-200" />
              View My Projects
            </span>
          </a>
        </div>

        {/* Button 2: Explore My GitHub */}
        <div className="kinetic-scroll-item w-full sm:w-auto">
          <a
            ref={(el) => {
              cardRefs.current[1] = el;
            }}
            href="https://github.com/meeedsahtoute"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative w-full sm:w-auto flex items-center justify-center px-10 py-5 font-bold text-[#050505] transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] bg-white rounded-2xl overflow-hidden hover:-translate-y-[2px] active:scale-[0.97] shadow-[0_0_24px_rgba(255,255,255,0.16)] hover:shadow-[0_0_36px_rgba(255,255,255,0.32)] border border-white"
          >
            {/* Glass highlight overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/40 to-transparent" />

            <span className="relative z-10 flex items-center gap-3 text-lg font-bold tracking-wide">
              <FiGithub className="group-hover:rotate-12 transition-transform duration-200" />
              Explore My GitHub
            </span>
          </a>
        </div>
      </motion.div>
    </section>
  );
}

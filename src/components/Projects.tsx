"use client";

import { motion } from "framer-motion";
import { FiGithub } from "react-icons/fi";
import { useSpecularBorderGrid } from "@/hooks/useSpecularBorderGrid";

interface ProjectItem {
  title: string;
  description: string;
  tags: string[];
  githubUrl: string;
  badge: {
    label: string;
    isActive?: boolean;
  };
}

const FEATURED_PROJECTS: ProjectItem[] = [
  {
    title: "M-Assahtout-TV",
    description:
      "Cross-platform smart media & IPTV player engineered in Rust (GPUI & libmpv) for Windows/Linux and Kotlin (Media3/ExoPlayer) for Android TV, featuring hardware-accelerated playback, smooth stream management, and automated CI/CD releases.",
    tags: ["Rust", "Kotlin", "Android TV", "libmpv", "Media3 / ExoPlayer"],
    githubUrl: "https://github.com/meeedsahtoute/M-Assahtout-TV",
    badge: {
      label: "FLAGSHIP",
    },
  },
  {
    title: "Telegram Job Hunter",
    description:
      "Autonomous zero-paywall job intelligence engine built in Python with SQLite persistence and GitHub Actions CI/CD. Aggregates live direct-contact opportunities across Hacker News, Reddit, GitHub Bounties, and remote APIs, eliminates middleman paywalls and off-target roles via multi-stage LLM scoring, and delivers tailored pitches to an interactive Telegram command center. Currently in active development — expanding real-time scrapers, anti-rate-limit routing, and automated workflow analytics.",
    tags: [
      "Python",
      "Telegram Bot API",
      "SQLite",
      "GitHub Actions",
      "LLM Pipelines",
    ],
    githubUrl: "https://github.com/meeedsahtoute/telegram-job-hunter",
    badge: {
      label: "In Active Development",
      isActive: true,
    },
  },
];

export default function Projects() {
  const { setItemRef, handlePointerMove, handlePointerLeave } =
    useSpecularBorderGrid<HTMLDivElement>();

  return (
    <section
      id="projects"
      className="py-28 relative w-full max-w-6xl mx-auto px-6 z-10 flex flex-col items-center justify-center"
    >
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-64 bg-neon-blue/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="text-center mb-12 relative z-10"
      >
        <span className="inline-block mb-4 px-3.5 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-widest border border-cyan-400/25 bg-gradient-to-r from-cyan-500/10 to-purple-500/10">
          <span className="bg-gradient-to-r from-[#22d3ee] to-[#c084fc] bg-clip-text text-transparent">
            FEATURED WORK
          </span>
        </span>

        <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">
            Featured Projects
          </span>
        </h2>

        <p className="text-zinc-400 max-w-2xl mx-auto text-lg leading-relaxed">
          Engineering builds focused on native performance, systems
          architecture, and intelligent automation.
        </p>
      </motion.div>

      {/* Stacked Spotlight Layout */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.28, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="w-full max-w-3xl mx-auto space-y-6 mb-10 relative z-10"
      >
        {FEATURED_PROJECTS.map((project, index) => (
          <div key={project.title} className="kinetic-scroll-item">
            <div
              ref={setItemRef(index)}
              style={{
                transition: "transform 200ms cubic-bezier(0.23, 1, 0.32, 1)",
              }}
              className="group relative rounded-2xl p-[1px] bg-white/[0.06] hover:-translate-y-[2px]"
            >
              {/* 1px Specular Reactive Border Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
                style={{
                  opacity: "var(--border-opacity, 0)",
                  background:
                    "radial-gradient(280px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), rgba(34, 211, 238, 0.85), rgba(192, 132, 252, 0.55) 45%, transparent 72%)",
                }}
              />

              {/* Grounded Dark Glass Card Surface */}
              <div className="relative z-10 rounded-[15px] bg-[#0b0b11]/90 backdrop-blur-md p-8 shadow-[0_4px_30px_rgba(0,0,0,0.5)] flex flex-col gap-6">
                <div>
                  <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                    <h3 className="text-2xl md:text-3xl font-bold">
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white transition-all duration-200 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-[#22d3ee] group-hover:to-[#c084fc]"
                      >
                        {project.title}
                      </a>
                    </h3>

                    {project.badge.isActive ? (
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono font-medium tracking-wide border border-emerald-400/25 bg-emerald-500/10 text-emerald-300 shrink-0">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.85)]"
                        />
                        {project.badge.label}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-widest border border-cyan-400/25 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 shrink-0">
                        <span className="bg-gradient-to-r from-[#22d3ee] to-[#c084fc] bg-clip-text text-transparent">
                          {project.badge.label}
                        </span>
                      </span>
                    )}
                  </div>

                  <p className="text-zinc-400 text-base leading-relaxed mb-6">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-mono text-zinc-300 bg-white/[0.04] border border-white/10 px-3 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-5 border-t border-white/10 flex items-center justify-between flex-wrap gap-4">
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-sm sm:text-base font-semibold text-cyan-300 hover:text-white transition-colors duration-200"
                  >
                    <FiGithub size={18} className="text-[#22d3ee]" />
                    <span>View Project on GitHub →</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Secondary Bottom CTA */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.28, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex justify-center"
      >
        <a
          href="https://github.com/meeedsahtoute"
          target="_blank"
          rel="noopener noreferrer"
          className="group relative inline-flex items-center justify-center px-8 py-4 font-semibold text-white transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] bg-[#0b0b11]/90 border border-white/15 rounded-full hover:border-cyan-400/50 hover:-translate-y-[2px] active:scale-[0.97] shadow-[0_4px_24px_rgba(0,0,0,0.5)] hover:shadow-[0_0_24px_rgba(34,211,238,0.2)]"
        >
          <span className="flex items-center gap-3 text-base tracking-wide">
            <FiGithub className="text-cyan-400 group-hover:rotate-12 transition-transform duration-200" />
            Explore More on GitHub
          </span>
        </a>
      </motion.div>
    </section>
  );
}

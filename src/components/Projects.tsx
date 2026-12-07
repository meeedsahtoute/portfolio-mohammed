"use client";

import { motion } from "framer-motion";
import { FiGithub, FiExternalLink } from "react-icons/fi";
import { useSpecularBorderGrid } from "@/hooks/useSpecularBorderGrid";

interface ProjectItem {
  title: string;
  description: string;
  tags: string[];
  githubUrl: string;
  liveUrl?: string;
}

const projects: ProjectItem[] = [
  {
    title: "M-Assahtout-TV",
    description:
      "Cross-platform smart media & IPTV player engineered in Rust (GPUI & libmpv) for Windows/Linux and Kotlin (Media3/ExoPlayer) for Android TV, featuring AI scene explanations, smart webcam playback tracking, and automated CI/CD releases.",
    tags: ["Rust", "Kotlin", "Android TV", "libmpv", "Gemini AI"],
    githubUrl: "https://github.com/meeedsahtoute",
  },
  {
    title: "GPU-Accelerated Portfolio",
    description:
      "High-performance personal portfolio powered by a custom multi-pass WebGL Navier-Stokes dark-silk fluid solver, 1px specular borders, and kinetic scroll physics.",
    tags: ["Next.js 16", "TypeScript", "WebGL / GLSL", "Tailwind CSS"],
    githubUrl: "https://github.com/meeedsahtoute/portfolio-mohammed",
    liveUrl: "https://mohammeddev.vercel.app",
  },
  {
    title: "Full-Stack Web & Logistics Portal",
    description:
      "Database-driven business web application featuring responsive dashboards, structured workflows, and relational data management built for real-world operations.",
    tags: ["Laravel", "PHP", "MySQL", "JavaScript"],
    githubUrl: "https://github.com/meeedsahtoute",
  },
];

export default function Projects() {
  const { setItemRef, handlePointerMove, handlePointerLeave } =
    useSpecularBorderGrid<HTMLDivElement>();

  return (
    <section
      id="projects"
      className="py-32 relative w-full max-w-6xl mx-auto px-6 z-10 flex flex-col items-center justify-center min-h-[60vh]"
    >
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-64 bg-neon-blue/10 blur-[120px] rounded-full pointer-events-none" />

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
          Selected native applications, full-stack systems, and GPU-driven web
          experiences.
        </p>
      </motion.div>

      {/* Featured 3-Card Grid */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full mx-auto mb-10 relative z-10"
      >
        {projects.map((project, idx) => (
          <motion.div
            key={project.title}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.28,
              delay: idx * 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="h-full"
          >
            <div className="kinetic-scroll-item h-full">
              <div
                ref={setItemRef(idx)}
                style={{
                  transition: "transform 200ms cubic-bezier(0.23, 1, 0.32, 1)",
                }}
                className="group relative h-full rounded-2xl p-[1px] bg-white/[0.06] hover:-translate-y-[2px]"
              >
                {/* 1px Specular Reactive Border Highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
                  style={{
                    opacity: "var(--border-opacity, 0)",
                    background:
                      "radial-gradient(240px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), rgba(34, 211, 238, 0.85), rgba(192, 132, 252, 0.55) 45%, transparent 72%)",
                  }}
                />

                {/* Grounded Dark Glass Card Surface */}
                <div className="relative z-10 h-full rounded-[15px] bg-[#0b0b11]/90 backdrop-blur-md p-6 flex flex-col justify-between gap-6 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-300 transition-colors duration-200">
                      {project.title}
                    </h3>
                    <p className="text-zinc-400 text-sm leading-relaxed mb-5">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs font-mono text-zinc-300 bg-white/[0.04] border border-white/10 px-2.5 py-1 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-4 border-t border-white/10">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors"
                    >
                      <FiGithub size={16} />
                      GitHub
                    </a>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
                      >
                        <FiExternalLink size={16} />
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Explore More on GitHub CTA */}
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

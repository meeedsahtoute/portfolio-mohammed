"use client";

import { motion } from "framer-motion";
import { HiOutlineBriefcase, HiOutlineExternalLink } from "react-icons/hi";
import { useSpecularBorderGrid } from "@/hooks/useSpecularBorderGrid";

interface TimelineItem {
  title: string;
  organization: string;
  url?: string;
  period: string;
  description: string;
  location: string;
}

const experiences: TimelineItem[] = [
  {
    title: "Web Development Intern",
    organization: "Joepify",
    url: "https://www.joepify.nl/",
    period: "March 2026 - September 2026",
    description:
      "Collaborated remotely to build and optimize responsive, scalable web solutions, integrate dynamic features, and enhance web application performance.",
    location: "Remote (Rotterdam, Netherlands)",
  },
  {
    title: "Web Development Intern",
    organization: "STE RIF SHIPPINGS SARL",
    period: "Previous",
    description:
      "Completed web development tasks using HTML, CSS, PHP, and MySQL. Gained hands-on experience in building structured, scalable database-driven web applications.",
    location: "Nador, Morocco",
  },
];

export default function ExperienceEducation() {
  const { setItemRef, handlePointerMove, handlePointerLeave } =
    useSpecularBorderGrid<HTMLDivElement>();

  return (
    <section
      id="experience"
      className="py-24 relative w-full max-w-6xl mx-auto px-6 z-10"
    >
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-center gap-4 mb-12">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 text-2xl shadow-[0_0_20px_rgba(6,182,212,0.15)]">
            <HiOutlineBriefcase />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            Experience
          </h2>
        </div>

        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative border-l-2 border-cyan-500/30 ml-6 space-y-10 pl-8"
        >
          {experiences.map((item, index) => (
            <motion.div
              key={item.organization}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.28,
                delay: index * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative"
            >
              {/* Timeline Dot */}
              <div className="absolute -left-[41px] top-1.5 w-4 h-4 rounded-full bg-cyan-400 ring-4 ring-cyan-500/20 shadow-[0_0_12px_#22d3ee]" />

              <div className="kinetic-scroll-item">
                <div
                  ref={setItemRef(index)}
                  style={{
                    transition:
                      "transform 200ms cubic-bezier(0.23, 1, 0.32, 1)",
                  }}
                  className="group relative rounded-2xl p-[1px] bg-white/[0.06] hover:-translate-y-[2px]"
                >
                  {/* 1px Specular Reactive Border Glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
                    style={{
                      opacity: "var(--border-opacity, 0)",
                      background:
                        "radial-gradient(240px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), rgba(34, 211, 238, 0.78), rgba(192, 132, 252, 0.5) 42%, transparent 72%)",
                    }}
                  />

                  <div className="relative z-10 rounded-[15px] bg-[#0b0b11]/90 backdrop-blur-md p-6 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
                    <div className="flex justify-between items-start flex-wrap gap-2 mb-2">
                      <h3 className="text-xl font-bold text-white">
                        {item.title}
                      </h3>
                      <span className="text-xs text-zinc-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
                        {item.period}
                      </span>
                    </div>

                    <div className="mb-3">
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 font-semibold inline-flex items-center gap-1.5 hover:underline"
                        >
                          {item.organization}
                          <HiOutlineExternalLink className="text-sm" />
                        </a>
                      ) : (
                        <span className="text-cyan-400 font-semibold">
                          {item.organization}
                        </span>
                      )}
                    </div>

                    <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                      {item.description}
                    </p>

                    <span className="inline-block text-xs text-zinc-300 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                      {item.location}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

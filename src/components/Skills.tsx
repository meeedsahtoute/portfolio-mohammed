"use client";

import { useRef } from "react";
import { motion, Variants } from "framer-motion";
import type { IconType } from "react-icons";
import { FiZap } from "react-icons/fi";
import {
  SiHtml5,
  SiCss,
  SiJavascript,
  SiBootstrap,
  SiLaravel,
  SiPhp,
  SiMysql,
  SiSqlite,
  SiMongodb,
  SiGit,
  SiGithub,
  SiGithubactions,
  SiDocker,
  SiPytest,
  SiPython,
  SiNextdotjs,
  SiTypescript,
  SiReact,
  SiTailwindcss,
  SiKotlin,
  SiRust,
} from "react-icons/si";

interface Skill {
  name: string;
  icon: IconType;
  color: string;
}

interface SkillCategory {
  title: string;
  items: Skill[];
}

const skillCategories: SkillCategory[] = [
  {
    title: "Frontend & UI",
    items: [
      { name: "HTML", icon: SiHtml5, color: "#E34F26" },
      { name: "CSS", icon: SiCss, color: "#1572B6" },
      { name: "Bootstrap", icon: SiBootstrap, color: "#7952B3" },
      { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E" },
      { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
      { name: "React.js", icon: SiReact, color: "#61DAFB" },
      { name: "Next.js", icon: SiNextdotjs, color: "#ffffff" },
      { name: "Tailwind CSS", icon: SiTailwindcss, color: "#06B6D4" },
    ],
  },
  {
    title: "Backend, Systems & Data",
    items: [
      { name: "Laravel", icon: SiLaravel, color: "#FF2D20" },
      { name: "PHP", icon: SiPhp, color: "#777BB4" },
      { name: "Python", icon: SiPython, color: "#3776AB" },
      { name: "Asyncio", icon: FiZap, color: "#22d3ee" },
      { name: "Kotlin", icon: SiKotlin, color: "#7F52FF" },
      { name: "Rust", icon: SiRust, color: "#ffffff" },
      { name: "MySQL", icon: SiMysql, color: "#4479A1" },
      { name: "SQLite", icon: SiSqlite, color: "#38bdf8" },
      { name: "MongoDB", icon: SiMongodb, color: "#47A248" },
    ],
  },
  {
    title: "DevOps & Testing",
    items: [
      { name: "Git", icon: SiGit, color: "#F05032" },
      { name: "GitHub", icon: SiGithub, color: "#ffffff" },
      { name: "Docker", icon: SiDocker, color: "#2496ED" },
      { name: "GitHub Actions", icon: SiGithubactions, color: "#2088FF" },
      { name: "Pytest", icon: SiPytest, color: "#0A9EDC" },
    ],
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
    },
  },
};

const itemVariants: Variants = {
  hidden: { y: 10, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.28,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export default function Skills() {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const pointerPosRef = useRef({ x: 0, y: 0 });

  const updateHighlights = () => {
    rafRef.current = null;
    const { x, y } = pointerPosRef.current;

    for (let i = 0; i < cardRefs.current.length; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mouse-x", `${(x - rect.left).toFixed(1)}px`);
      el.style.setProperty("--mouse-y", `${(y - rect.top).toFixed(1)}px`);
      el.style.setProperty("--border-opacity", "1");
    }
  };

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerPosRef.current.x = e.clientX;
    pointerPosRef.current.y = e.clientY;
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(updateHighlights);
    }
  };

  const handleGridPointerLeave = () => {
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

  let runningIndex = 0;

  return (
    <section
      id="skills"
      className="py-24 relative w-full max-w-6xl mx-auto px-6 z-10"
    >
      {/* TITLE */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="text-center mb-16"
      >
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
          <span className="bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
            Technologies I Use
          </span>
        </h2>

        <p className="text-zinc-400 max-w-2xl mx-auto text-lg">
          The technologies and tools I use to build scalable,
          high-performance applications.
        </p>
      </motion.div>

      {/* CATEGORIZED SKILLS GRID */}
      <div
        onPointerMove={handleGridPointerMove}
        onPointerLeave={handleGridPointerLeave}
        className="space-y-12"
      >
        {skillCategories.map((category) => (
          <div key={category.title}>
            <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-4">
              {category.title}
            </h3>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5"
            >
              {category.items.map((skill) => {
                const Icon = skill.icon;
                const cardIdx = runningIndex++;

                return (
                  <div key={skill.name} className="kinetic-scroll-item h-full">
                    <motion.div variants={itemVariants} className="h-full">
                      <div
                        ref={(el) => {
                          cardRefs.current[cardIdx] = el;
                        }}
                        className="group relative h-full min-h-[144px] rounded-2xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-md p-6 flex flex-col items-center justify-center gap-3.5 hover:border-white/20 hover:bg-white/[0.04] hover:-translate-y-[2px] transition-all duration-200 overflow-hidden"
                      >
                        {/* Subtle radial pointer sheen */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                          style={{
                            opacity: "var(--border-opacity, 0)",
                            background:
                              "radial-gradient(180px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), rgba(255, 255, 255, 0.06), transparent 72%)",
                          }}
                        />

                        <Icon
                          size={42}
                          style={{ color: skill.color }}
                          className="relative z-10 transition-[filter,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:brightness-110 group-hover:scale-105"
                        />

                        <span className="relative z-10 text-sm text-zinc-300 font-medium text-center group-hover:text-white transition-colors duration-200">
                          {skill.name}
                        </span>
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </motion.div>
          </div>
        ))}
      </div>
    </section>
  );
}

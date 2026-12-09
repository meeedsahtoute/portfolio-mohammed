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
  SiKotlin,
  SiRust,
} from "react-icons/si";

interface Skill {
  name: string;
  icon: IconType;
  color: string;
  progress?: string;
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
      { name: "Bootstrap", icon: SiBootstrap, color: "#7952B3", progress: "80%" },
      { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E", progress: "85%" },
      { name: "TypeScript", icon: SiTypescript, color: "#3178C6", progress: "80%" },
      { name: "React.js", icon: SiReact, color: "#61DAFB", progress: "85%" },
      { name: "Next.js", icon: SiNextdotjs, color: "#ffffff", progress: "85%" },
    ],
  },
  {
    title: "Backend, Systems & Data",
    items: [
      { name: "Laravel", icon: SiLaravel, color: "#FF2D20", progress: "70%" },
      { name: "Python", icon: SiPython, color: "#3776AB", progress: "80%" },
      { name: "Asyncio", icon: FiZap, color: "#22d3ee" },
      { name: "Kotlin", icon: SiKotlin, color: "#7F52FF", progress: "75%" },
      { name: "Rust", icon: SiRust, color: "#ffffff", progress: "70%" },
      { name: "MySQL", icon: SiMysql, color: "#4479A1" },
      { name: "SQLite", icon: SiSqlite, color: "#38bdf8" },
      { name: "MongoDB", icon: SiMongodb, color: "#47A248", progress: "65%" },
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

  const updateBorders = () => {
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
      rafRef.current = window.requestAnimationFrame(updateBorders);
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
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">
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
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6"
            >
              {category.items.map((skill) => {
                const Icon = skill.icon;
                const cardIdx = runningIndex++;

                return (
                  <div key={skill.name} className="kinetic-scroll-item h-full">
                    <motion.div variants={itemVariants} className="h-full">
                      {/* 1px Specular Reactive Border Shell */}
                      <div
                        ref={(el) => {
                          cardRefs.current[cardIdx] = el;
                        }}
                        style={{
                          transition:
                            "transform 200ms cubic-bezier(0.23, 1, 0.32, 1), border-color 200ms cubic-bezier(0.23, 1, 0.32, 1)",
                        }}
                        className="group relative h-full rounded-2xl p-[1px] bg-white/[0.06] hover:-translate-y-[2px]"
                      >
                        {/* Razor-thin 1px cyan-to-purple radial border highlight */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
                          style={{
                            opacity: "var(--border-opacity, 0)",
                            background:
                              "radial-gradient(220px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), rgba(34, 211, 238, 0.78), rgba(192, 132, 252, 0.5) 42%, transparent 72%)",
                          }}
                        />

                        {/* Grounded dark glass card surface */}
                        <div className="relative z-10 h-full rounded-[15px] bg-[#0b0b11]/90 backdrop-blur-md p-6 flex flex-col items-center justify-center gap-3 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
                          <Icon
                            size={48}
                            style={{ color: skill.color }}
                            className="transition-[filter,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:brightness-110 group-hover:drop-shadow-[0_0_12px_rgba(255,255,255,0.18)]"
                          />

                          <span className="text-zinc-300 font-medium text-center group-hover:text-white transition-colors duration-200">
                            {skill.name}
                          </span>

                          {skill.progress && (
                            <div className="w-full mt-2">
                              <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  whileInView={{ width: skill.progress }}
                                  viewport={{ once: true }}
                                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                                  className="h-full bg-gradient-to-r from-purple-400 to-cyan-400 rounded-full"
                                />
                              </div>
                            </div>
                          )}
                        </div>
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

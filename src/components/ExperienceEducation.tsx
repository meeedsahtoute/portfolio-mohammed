"use client";

import { motion } from "framer-motion";
import { HiOutlineBriefcase, HiOutlineAcademicCap, HiOutlineExternalLink } from "react-icons/hi";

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

const education: TimelineItem[] = [
  {
    title: "Full Stack Web Coding Bootcamp (9 Months)",
    organization: "WEB4JOBS - 2S Coding",
    period: "July 2026 - Present (En cours)",
    description:
      "Intensive 9-month professional training program focused on modern web development workflows, practical problem solving, advanced frameworks, and job-ready industry skills.",
    location: "Morocco",
  },
  {
    title: "Digital Development (Full Stack Web)",
    organization: "OFPPT",
    period: "2023 - 2025",
    description:
      "Specialized in web technologies, modern frameworks, database management, and agile software development practices.",
    location: "Nador, Morocco",
  },
  {
    title: "Baccalauréat in Physical Sciences",
    organization: "Lycée",
    period: "2023",
    description: "High School Diploma in Experimental Sciences - Physical Sciences stream.",
    location: "Nador, Morocco",
  },
];

export default function ExperienceEducation() {
  return (
    <section id="experience" className="py-24 relative w-full max-w-6xl mx-auto px-6 z-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        
        {/* Experience Column */}
        <div>
          <div className="flex items-center gap-4 mb-12">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 text-2xl shadow-[0_0_20px_rgba(6,182,212,0.15)]">
              <HiOutlineBriefcase />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white">
              Experience
            </h2>
          </div>

          <div className="relative border-l-2 border-cyan-500/30 ml-6 space-y-10 pl-8">
            {experiences.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.28, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                {/* Timeline Dot */}
                <div className="absolute -left-[41px] top-1.5 w-4 h-4 rounded-full bg-cyan-400 ring-4 ring-cyan-500/20 shadow-[0_0_12px_#22d3ee]" />

                <div className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/20 transition-all duration-300">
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
              </motion.div>
            ))}
          </div>
        </div>

        {/* Education Column */}
        <div>
          <div className="flex items-center gap-4 mb-12">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 text-2xl shadow-[0_0_20px_rgba(168,85,247,0.15)]">
              <HiOutlineAcademicCap />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white">
              Education
            </h2>
          </div>

          <div className="relative border-l-2 border-purple-500/30 ml-6 space-y-10 pl-8">
            {education.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.28, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                {/* Timeline Dot */}
                <div className="absolute -left-[41px] top-1.5 w-4 h-4 rounded-full bg-purple-400 ring-4 ring-purple-500/20 shadow-[0_0_12px_#c084fc]" />

                <div className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/20 transition-all duration-300">
                  <div className="flex justify-between items-start flex-wrap gap-2 mb-2">
                    <h3 className="text-xl font-bold text-white">
                      {item.title}
                    </h3>
                    <span className="text-xs text-zinc-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
                      {item.period}
                    </span>
                  </div>

                  <span className="text-purple-400 font-semibold block mb-3">
                    {item.organization}
                  </span>

                  <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                    {item.description}
                  </p>

                  <span className="inline-block text-xs text-zinc-300 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                    {item.location}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
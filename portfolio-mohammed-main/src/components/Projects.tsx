"use client";

import React from "react";
import { motion } from "framer-motion";
import { FaExternalLinkAlt, FaGithub } from "react-icons/fa";

interface Project {
  title: string;
  description: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
}

const projects: Project[] = [
  {
    title: "Interactive Game & Logic Simulation",
    description: "A logic-based interactive application and animations designed with visual programming fundamentals.",
    technologies: ["Scratch", "Game Logic", "Creative Computing"],
    githubUrl: "https://github.com/meeedsahtoute",
    liveUrl: "#",
  },
  {
    title: "Full-Stack Web Application",
    description: "Modern web application built with robust backend APIs, relational database design, and responsive interactive UI.",
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "MySQL"],
    githubUrl: "https://github.com/meeedsahtoute",
    liveUrl: "#",
  },
  {
    title: "Management & Dashboard System",
    description: "Scalable data management portal featuring secure authentication, role-based controls, and dynamic reporting.",
    technologies: ["Laravel", "PHP", "MySQL", "REST API"],
    githubUrl: "https://github.com/meeedsahtoute",
    liveUrl: "#",
  },
];

export default function Projects() {
  return (
    <section id="projects" className="py-20 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Featured <span className="text-emerald-400">Projects</span>
          </h2>
          <div className="w-20 h-1 bg-emerald-500 mx-auto rounded-full"></div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-6 flex flex-col justify-between hover:border-emerald-500/50 transition-all duration-300"
            >
              <div>
                <h3 className="text-xl font-bold text-white mb-3">
                  {project.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  {project.description}
                </p>
              </div>

              <div>
                <div className="flex flex-wrap gap-2 mb-6">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-4 pt-4 border-t border-slate-700/50">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 text-sm"
                    >
                      <FaGithub className="text-lg" />
                      <span>Code</span>
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-sm"
                    >
                      <FaExternalLinkAlt />
                      <span>Demo</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
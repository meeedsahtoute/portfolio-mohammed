"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Typewriter } from "react-simple-typewriter";
import { FiArrowDown, FiMail } from "react-icons/fi";
import { useMagneticPull } from "@/hooks/useMagneticPull";

export default function Hero() {
  const workBtnRef = useMagneticPull<HTMLDivElement>();
  const contactBtnRef = useMagneticPull<HTMLDivElement>();

  return (
    <section id="hero" className="relative min-h-screen flex flex-col items-center justify-center w-full px-6 pt-20 overflow-hidden">
      <div className="flex flex-col items-center justify-center z-10 w-full max-w-5xl">
        
        {/* Profile Image with Slow-Rotating Conic Neon Halo */}
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative mb-8"
        >
          {/* Soft blurred rotating conic halo behind avatar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-full blur-xl opacity-65 motion-safe:animate-[spin_12s_linear_infinite]"
            style={{
              background: "conic-gradient(from 0deg, #00f5ff, #d946ef, #00f5ff)",
            }}
          />
          {/* Crisp 2px rotating conic rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[2px] rounded-full opacity-90 motion-safe:animate-[spin_12s_linear_infinite]"
            style={{
              background: "conic-gradient(from 0deg, #00f5ff, #d946ef, #00f5ff)",
            }}
          />
          <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full overflow-hidden border-[3px] border-[#05050a] bg-[#0a0a0f] z-10 shadow-[0_0_32px_rgba(217,70,239,0.28)]">
            <Image
              src="/profile.jpg"
              alt="Mohammed Assahtout"
              fill
              className="object-cover object-top"
              priority
            />
          </div>
        </motion.div>

        {/* Text Introduction */}
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="text-center space-y-4"
        >
          <h2 className="text-lg sm:text-xl md:text-2xl font-medium text-zinc-300">
            Hello World, I&apos;m
          </h2>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight text-white mb-2 pb-2">
            <span className="text-gradient drop-shadow-[0_0_15px_rgba(0,243,255,0.5)]">
              Mohammed Assahtout
            </span>
          </h1>
          
          <div className="min-h-[3.75rem] sm:min-h-[3.25rem] md:min-h-[3rem] px-2 flex items-center justify-center text-lg sm:text-2xl md:text-4xl font-semibold text-zinc-100 leading-snug max-w-full">
            <span className="inline-flex flex-wrap items-center justify-center text-center">
              <span className="mr-2 text-cyan-400 shrink-0">&gt;</span>
              <Typewriter
                words={[
                  "Full-Stack Web Developer",
                  "Custom Web Applications & Platforms",
                  "High-Converting Business Websites",
                  "Modern Digital Solutions & Architecture",
                ]}
                loop={true}
                cursor
                cursorStyle="_"
                typeSpeed={70}
                deleteSpeed={50}
                delaySpeed={2000}
              />
            </span>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div 
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto"
        >
          <div ref={workBtnRef} className="inline-flex w-full sm:w-auto justify-center">
            <a
              href="#projects"
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg h-11 px-6 text-sm font-medium tracking-tight bg-white text-[#05050a] hover:bg-zinc-200 transition-all duration-200 shadow-[0_0_20px_rgba(255,255,255,0.12)] hover:shadow-[0_0_25px_rgba(255,255,255,0.22)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <span>View Work</span>
              <FiArrowDown
                aria-hidden="true"
                className="w-4 h-4 group-hover:translate-y-0.5 transition-transform duration-200"
              />
            </a>
          </div>
          
          <div ref={contactBtnRef} className="inline-flex w-full sm:w-auto justify-center">
            <a
              href="#contact"
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg h-11 px-6 text-sm font-medium tracking-tight bg-white/[0.04] text-zinc-100 border border-white/15 backdrop-blur-md hover:bg-white/[0.08] hover:border-white/30 transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              <FiMail
                aria-hidden="true"
                className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors duration-200"
              />
              <span>Contact Me</span>
            </a>
          </div>
        </motion.div>
      </div>
      
      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex flex-col items-center animate-bounce text-zinc-500"
      >
        <span className="text-xs uppercase tracking-widest mb-2 font-mono">Scroll</span>
        <FiArrowDown size={20} />
      </motion.div>
    </section>
  );
}

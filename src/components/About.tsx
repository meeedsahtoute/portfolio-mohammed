"use client";

import { motion } from "framer-motion";
import { HiOutlineLocationMarker } from "react-icons/hi";
import { HiOutlineCode } from "react-icons/hi";

export default function About() {
  return (
    <section id="about" className="py-24 relative w-full max-w-6xl mx-auto px-6 z-10">
      <div className="glass-panel rounded-3xl p-8 md:p-12 border border-white/5 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
              About <span className="text-zinc-500">Me</span>
            </h2>

            <p className="text-zinc-400 text-lg leading-relaxed mb-8">
              I am a <span className="text-cyan-400 font-medium">Full-Stack Web Developer</span> focused on engineering scalable web applications, custom business platforms, and high-converting digital experiences for companies and agencies. I combine clean backend architecture with fast, responsive frontends built for real-world reliability.
            </p>

            <div className="h-px bg-white/10 w-full mb-8" />

            {/* Info Grid (Age removed) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Location */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 text-2xl flex-shrink-0">
                  <HiOutlineLocationMarker />
                </div>
                <div>
                  <span className="text-xs text-zinc-500 block uppercase tracking-wider font-semibold">Location</span>
                  <span className="text-zinc-200 font-medium">Nador, Morocco</span>
                </div>
              </div>

              {/* Experience */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 text-2xl flex-shrink-0">
                  <HiOutlineCode />
                </div>
                <div>
                  <span className="text-xs text-zinc-500 block uppercase tracking-wider font-semibold">Focus</span>
                  <span className="text-zinc-200 font-medium">Full-Stack Web Solutions</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Visual Box */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.28, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full min-h-[300px] rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center relative group overflow-hidden"
          >
            <div className="text-zinc-800 text-8xl md:text-9xl font-mono select-none group-hover:text-zinc-700/60 transition-colors duration-500">
              &lt;/&gt;
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { PiStudent, PiBookOpenText, PiGraduationCap } from "react-icons/pi";

const FORMATIONS = [
  {
    step: 1,
    icon: PiBookOpenText,       
    color: "#6CCF4A",
    border: "#6CCF4A",
    label: "Première année de",
    title: "Licence Professionnelle — L1",
    school: "ENI Fianarantsoa",
    year: "2023 – 2024",
  },
  {
    step: 2,
    icon: PiStudent,           
    color: "#378ADD",
    border: "#378ADD",
    label: "Deuxième année de",
    title: "Licence Professionnelle — L2",
    school: "ENI Fianarantsoa",
    year: "2024 – 2025",
  },
  {
    step: 3,
    icon: PiGraduationCap,     
    color: "#7F77DD",
    border: "#7F77DD",
    label: "Troisième année de",
    title: "Licence Professionnelle — L3",
    school: "ENI Fianarantsoa",
    year: "2025 – 2026",
  },
];

export default function Formation() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section
      ref={ref}
      className="py-20 px-4 text-center"
      aria-label="Formation académique"
    >
      {/* Heading */}
      <motion.p
        className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#6CCF4A] mb-1"
        initial={{ opacity: 0, y: 12 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.45 }}
      >
        Parcours académique
      </motion.p>
      <motion.h2
        className="text-3xl lg:text-4xl font-bold mb-12"
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.45, delay: 0.07 }}
      >
        Ma <span className="text-[#6CCF4A]">formation</span>
      </motion.h2>

      {/* ── Desktop : ligne horizontale ── */}
      <div className="hidden md:block relative max-w-6xl mx-auto">

        {/* Ligne de connexion */}
        <div className="absolute top-[36px] left-[12.5%] right-[12.5%] h-px bg-[#6CCF4A] z-0" />
        <motion.div
        className="absolute top-[36px] left-[12.5%] h-px bg-gradient-to-r from-[#6CCF4A] via-[#378ADD] to-[#7F77DD] z-0"
        initial={{ width: 0 }}
        animate={inView ? { width: "75%" } : {}}
        transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
        />
        <div className="grid grid-cols-3 gap-6 relative z-10">
          {FORMATIONS.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.step}
                className="flex flex-col items-center"
                initial={{ opacity: 0, y: 24 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.2 + i * 0.15, ease: "easeOut" }}
              >
                {/* Icône */}
                <div
                  className="w-[72px] h-[72px] rounded-2xl flex items-center justify-center mb-5 relative"
                  style={{ background: f.color + "22", border: `2px solid ${f.color}` }}
                >
                  <Icon size={32} style={{ color: f.color }} />
                  <span
                    className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center text-white"
                    style={{ background: f.color }}
                  >
                    {f.step}
                  </span>
                </div>

                {/* Card */}
                <div
                  className="w-full rounded-xl px-4 py-4 text-left
                             border"
                  style={{ borderColor: f.border }}
                >
                  <p className="text-xs font-medium mb-1" style={{ color: f.color }}>
                    {f.label}
                  </p>
                  <p className="text-sm font-semibold leading-snug mb-1">
                    {f.title}
                  </p>
                  <p className="text-xs">{f.school}</p>
                  <p className="text-xs mt-1">{f.year}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="md:hidden relative max-w-sm mx-auto">

        {/* Ligne verticale */}
        <div className="absolute left-5 top-0 bottom-0 w-px" />
        <motion.div
          className="absolute left-5 top-0 w-px bg-gradient-to-b from-[#6CCF4A] via-[#378ADD] to-[#7F77DD]"
          initial={{ height: 0 }}
          animate={inView ? { height: "100%" } : {}}
          transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
        />

        <div className="flex flex-col gap-8">
          {FORMATIONS.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.step}
                className="flex items-start gap-4 relative"
                initial={{ opacity: 0, x: -16 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.45, delay: 0.2 + i * 0.15 }}
              >
                {/* Dot sur la ligne */}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 relative z-10"
                  style={{ background: f.color + "22", border: `2px solid ${f.color}` }}
                >
                  <Icon size={18} style={{ color: f.color }} />
                </div>

                {/* Contenu */}
                <div
                  className="flex-1 rounded-xl px-4 py-3 text-left border"
                  style={{ borderColor: f.border }}
                >
                  <p className="text-[11px] font-medium mb-0.5" style={{ color: f.color }}>
                    {f.label} · {f.year}
                  </p>
                  <p className="font-semibold leading-snug">
                    {f.title}
                  </p>
                  <p className="text-sm mt-0.5">{f.school}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
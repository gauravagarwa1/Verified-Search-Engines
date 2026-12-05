import React from "react";
import { motion } from "motion/react";
import {
  Stethoscope,
  Briefcase,
  Dna,
  GraduationCap,
  Landmark,
  Compass,
  Receipt,
  Scale,
  ShieldCheck,
  BarChart3,
  Rocket,
  Cpu,
  Database,
  CloudSun,
  Award,
  BookOpen,
  Fingerprint,
  Vote,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import type { IntentPath, QueryClassification } from "@/types";

interface TopicClassifierProps {
  classification: QueryClassification;
  activeCategory: string;
  onSelectPath: (path: IntentPath) => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  stethoscope: <Stethoscope className="w-4 h-4" />,
  briefcase: <Briefcase className="w-4 h-4" />,
  dna: <Dna className="w-4 h-4" />,
  "graduation-cap": <GraduationCap className="w-4 h-4" />,
  landmark: <Landmark className="w-4 h-4" />,
  compass: <Compass className="w-4 h-4" />,
  receipt: <Receipt className="w-4 h-4" />,
  scale: <Scale className="w-4 h-4" />,
  "shield-check": <ShieldCheck className="w-4 h-4" />,
  "bar-chart": <BarChart3 className="w-4 h-4" />,
  rocket: <Rocket className="w-4 h-4" />,
  cpu: <Cpu className="w-4 h-4" />,
  database: <Database className="w-4 h-4" />,
  "cloud-sun": <CloudSun className="w-4 h-4" />,
  award: <Award className="w-4 h-4" />,
  "book-open": <BookOpen className="w-4 h-4" />,
  fingerprint: <Fingerprint className="w-4 h-4" />,
  vote: <Vote className="w-4 h-4" />,
};

const ACCENT_STYLES: Record<string, string> = {
  emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  violet: "text-accent bg-accent-soft border-accent/25",
  cyan: "text-sky-400 bg-sky-500/10 border-sky-500/20",
  amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  slate: "text-ink-secondary bg-surface-3 border-strong",
};

export const TopicClassifier: React.FC<TopicClassifierProps> = ({
  classification,
  activeCategory,
  onSelectPath,
}) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="rounded-2xl bg-surface-1 border border-hairline p-4 sm:p-5"
      aria-label="Topic classification"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-accent">
            <Sparkles className="w-3 h-3" />
            <span>Topic Classification · Guided Discovery</span>
          </div>
          <h3 className="font-display text-base sm:text-lg font-bold tracking-tight text-ink-primary mt-1">
            {classification.topic_label}
          </h3>
          <p className="text-xs text-ink-secondary mt-0.5">
            {classification.prompt_question}
          </p>
        </div>
        <span className="self-start sm:self-center font-mono text-[10px] px-2.5 py-1 rounded-full bg-surface-2 border border-hairline text-ink-muted">
          {classification.paths.length} knowledge paths
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
        {classification.paths.map((path, idx) => {
          const isSelected = activeCategory === path.category;
          const badgeStyle = ACCENT_STYLES[path.accent] || ACCENT_STYLES.violet;
          return (
            <motion.button
              key={path.id}
              type="button"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.2 }}
              onClick={() => onSelectPath(path)}
              className={`group text-left rounded-xl p-3.5 border transition-all duration-200 flex flex-col justify-between gap-2.5 ${
                isSelected
                  ? "bg-accent-soft border-accent/50"
                  : "bg-surface-2/60 border-hairline hover:bg-surface-2 hover:border-strong"
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${badgeStyle}`}>
                  {ICON_MAP[path.icon] || <Compass className="w-4 h-4" />}
                </div>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-surface-1 border border-hairline text-ink-muted">
                  {path.tag}
                </span>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-ink-primary group-hover:text-accent transition-colors">
                    {path.title}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
                <p className="text-[11px] text-ink-secondary leading-relaxed mt-1 line-clamp-2">
                  {path.subtitle}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.section>
  );
};

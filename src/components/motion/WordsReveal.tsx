"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

type Tag = "h1" | "h2" | "h3" | "p";

type WordsRevealProps = {
  /** One string, or several strings rendered as stacked lines. */
  text: string | readonly string[];
  as?: Tag;
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  amount?: number;
  dir?: "auto" | "ltr" | "rtl";
};

/**
 * Framer-style heading reveal: every word rises 34px out of a 10px blur,
 * staggered, once the heading scrolls into view.
 */
export function WordsReveal({
  text,
  as = "h2",
  className,
  lineClassName = "block",
  delay = 0.05,
  stagger = 0.07,
  amount = 0.4,
  dir,
}: WordsRevealProps) {
  const reduce = useReducedMotion();
  const lines = typeof text === "string" ? [text] : text;
  const Comp = motion[as];
  let wordIndex = 0;

  return (
    <Comp
      className={cn(className)}
      dir={dir}
      initial={reduce ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount }}
    >
      {lines.map((line, li) => {
        const words = line.split(/\s+/).filter(Boolean);
        const content = words.map((word, wi) => {
          const i = wordIndex++;
          return (
            <span key={`${li}-${wi}`}>
              <motion.span
                className="inline-block will-change-[transform,filter,opacity]"
                variants={{
                  hidden: { opacity: 0.001, y: 34, filter: "blur(10px)" },
                  shown: {
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                    transition: { duration: 0.8, delay: delay + i * stagger, ease: EASE },
                  },
                }}
              >
                {word}
              </motion.span>
              {wi < words.length - 1 ? " " : null}
            </span>
          );
        });
        return lines.length > 1 ? (
          <span key={li} className={lineClassName}>
            {content}
          </span>
        ) : (
          content
        );
      })}
    </Comp>
  );
}
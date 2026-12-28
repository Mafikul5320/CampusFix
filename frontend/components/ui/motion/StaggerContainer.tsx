"use client";

import { ReactNode } from "react";
import { motion, useReducedMotion, Variants } from "framer-motion";

interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  trigger?: "mount" | "inView";
}

export default function StaggerContainer({
  children,
  className = "",
  staggerDelay = 0.05,
  trigger = "mount",
}: StaggerContainerProps) {
  const prefersReduced = useReducedMotion();

  const variants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReduced ? 0 : staggerDelay,
      },
    },
  };

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  if (trigger === "inView") {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}

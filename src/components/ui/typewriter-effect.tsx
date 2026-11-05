// src/components/ui/typewriter-effect.tsx
"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export const TypewriterEffectSmooth = ({
  words,
  className,
  cursorClassName,
}: {
  words: {
    text: string;
    className?: string;
  }[];
  className?: string;
  cursorClassName?: string;
}) => {
  // split text inside of words into array of characters
  const wordsArray = words.map((word) => {
    return {
      ...word,
      text: word.text.split(""),
    };
  });
  const renderWords = () => {
    return (
      <div className="flex">
        {wordsArray.map((word, idx) => {
          return (
            <div key={`word-${idx}`} className="inline-block">
              {word.text.map((char, index) => (
                <span
                  key={`char-${index}`}
                  className={cn(`text-[#F4F4F5]`, word.className)}
                >
                  {char}
                </span>
              ))}
              &nbsp;
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={cn("flex space-x-1 mb-6", className)}>
      <motion.div
        className="overflow-hidden pb-2"
        initial={{
          width: "0%",
        }}
        whileInView={{
          width: "fit-content",
        }}
        transition={{
          duration: 1.5,
          ease: "linear",
          delay: 0.3,
        }}
        viewport={{ once: true }}
      >
        <div
          // SHRUNK FONT SIZES HERE:
          className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tighter drop-shadow-sm leading-tight"
          style={{ whiteSpace: "nowrap" }}
        >
          {renderWords()}{" "}
        </div>
      </motion.div>
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: 0.8,
          repeat: Infinity,
          repeatType: "reverse",
        }}
        className={cn(
          // SHRUNK CURSOR HEIGHT HERE:
          "block rounded-sm w-[4px] h-6 sm:h-8 lg:h-10 bg-[#18181B]",
          cursorClassName
        )}
      ></motion.span>
    </div>
  );
};
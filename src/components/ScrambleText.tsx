"use client";

import { useEffect, useState, useRef } from "react";

const CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";

export default function ScrambleText({ 
  text, 
  className = "", 
  scrambleDelay = 0 
}: { 
  text: string; 
  className?: string;
  scrambleDelay?: number;
}) {
  const [displayText, setDisplayText] = useState(text);
  const containerRef = useRef<HTMLSpanElement>(null);
  const [isInView, setInView] = useState(false);

  // starts once the text is on screen, then stops watching
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "-50px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  
  useEffect(() => {
    if (!isInView) return;

    let iteration = 0;
    let interval: ReturnType<typeof setInterval>;

    const startScrambling = () => {
      clearInterval(interval);
      interval = setInterval(() => {
        setDisplayText((prev) =>
          prev
            .split("")
            .map((letter, index) => {
              if (index < iteration) {
                return text[index];
              }
              return CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
            })
            .join("")
        );

        if (iteration >= text.length) {
          clearInterval(interval);
        }

        iteration += 1 / 3;
      }, 30);
    };

    if (scrambleDelay > 0) {
      setTimeout(startScrambling, scrambleDelay);
    } else {
      startScrambling();
    }

    return () => clearInterval(interval);
  }, [text, isInView, scrambleDelay]);

  return (
    <span ref={containerRef} className={`anim-fade ${className}`}>
      {displayText}
    </span>
  );
}

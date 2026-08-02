import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface CircularProgressProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  score,
  size = 180,
  strokeWidth = 14,
}) => {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  useEffect(() => {
    // Animate the text number count-up
    let start = 0;
    const end = score;
    if (start === end) {
      setAnimatedScore(end);
      return;
    }

    const duration = 1.5; // seconds
    const totalFrames = 60;
    const intervalTime = (duration * 1000) / totalFrames;
    const increment = (end - start) / totalFrames;

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        clearInterval(timer);
        setAnimatedScore(end);
      } else {
        setAnimatedScore(Math.floor(start));
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [score]);

  // Determine feedback color class based on score
  let scoreColorClass = 'text-indigo-500';
  let gradientId = 'score-gradient-indigo';
  let stopColors = { start: '#8b5cf6', end: '#6366f1' }; // purple to indigo

  if (score >= 85) {
    scoreColorClass = 'text-emerald-500';
    gradientId = 'score-gradient-emerald';
    stopColors = { start: '#34d399', end: '#059669' }; // emerald
  } else if (score < 70) {
    scoreColorClass = 'text-amber-500';
    gradientId = 'score-gradient-amber';
    stopColors = { start: '#fbbf24', end: '#d97706' }; // amber
  }

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90 w-full h-full">
        {/* Background Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="stroke-slate-100 dark:stroke-slate-800/80"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        
        {/* Gradient Definition */}
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={stopColors.start} />
            <stop offset="100%" stopColor={stopColors.end} />
          </linearGradient>
        </defs>

        {/* Animated Front Circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - (score / 100) * circumference }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          strokeLinecap="round"
        />
      </svg>

      {/* Score Text Overlay */}
      <div className="absolute flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className={`text-5xl font-extrabold tracking-tight font-display ${scoreColorClass}`}
        >
          {animatedScore}
        </motion.span>
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-1">
          Overall
        </span>
      </div>
    </div>
  );
};

export default CircularProgress;

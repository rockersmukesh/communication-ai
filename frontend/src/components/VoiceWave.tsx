import React from 'react';
import { motion } from 'framer-motion';

interface VoiceWaveProps {
  status: 'idle' | 'listening' | 'speaking' | 'thinking';
}

export const VoiceWave: React.FC<VoiceWaveProps> = ({ status }) => {
  // Generate random heights and animation delays for each wave bar to make it look organic
  const barCount = 18;
  const bars = Array.from({ length: barCount });

  // Set color and speed coefficients based on status
  let barColorClass = 'bg-slate-300 dark:bg-slate-700';
  let animationDuration = 1.5;
  let minHeight = 4;
  let maxHeight = 8; // in tailwind units (1 = 4px)

  if (status === 'speaking') {
    barColorClass = 'bg-gradient-to-t from-indigo-500 via-purple-500 to-pink-500';
    animationDuration = 0.8;
    minHeight = 8;
    maxHeight = 36;
  } else if (status === 'listening') {
    barColorClass = 'bg-gradient-to-t from-emerald-400 to-teal-500';
    animationDuration = 1.0;
    minHeight = 12;
    maxHeight = 44;
  } else if (status === 'thinking') {
    barColorClass = 'bg-gradient-to-t from-amber-400 to-orange-500';
    animationDuration = 1.6;
    minHeight = 8;
    maxHeight = 16;
  }

  return (
    <div className="flex items-center justify-center gap-1.5 h-48 px-8 bg-slate-500/5 dark:bg-slate-900/10 rounded-2xl border border-slate-200/20 dark:border-slate-800/20 backdrop-blur-sm w-full max-w-lg mx-auto overflow-hidden">
      {status === 'idle' ? (
        <div className="flex gap-1 items-center justify-center">
          {bars.map((_, i) => (
            <div
              key={i}
              className={`w-1 rounded-full ${barColorClass}`}
              style={{ height: '8px' }}
            />
          ))}
        </div>
      ) : status === 'thinking' ? (
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-3.5 h-3.5 rounded-full bg-amber-400"
                animate={{
                  scale: [1, 1.4, 1],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 1.0,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>
          <span className="text-sm font-medium text-amber-500 animate-pulse tracking-wider">
            AI is thinking...
          </span>
        </div>
      ) : (
        <div className="flex items-end justify-center gap-1 h-36">
          {bars.map((_, i) => {
            // Distribute heights in a bell-like curve (middle bars taller)
            const distanceFromCenter = Math.abs(i - barCount / 2);
            const factor = 1 - distanceFromCenter / (barCount / 1.5);
            const peakHeight = Math.max(minHeight, Math.floor(maxHeight * Math.max(0.2, factor)));
            
            // Random delay to create natural asymmetry
            const delay = (i % 3) * 0.15 + (i * 0.02);

            return (
              <motion.div
                key={i}
                className={`w-1.5 rounded-full ${barColorClass}`}
                initial={{ height: minHeight }}
                animate={{
                  height: [
                    `${minHeight}px`,
                    `${peakHeight}px`,
                    `${minHeight + (peakHeight - minHeight) * 0.3}px`,
                    `${peakHeight * 0.9}px`,
                    `${minHeight}px`
                  ],
                }}
                transition={{
                  duration: animationDuration,
                  repeat: Infinity,
                  delay: delay,
                  ease: 'easeInOut',
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default VoiceWave;

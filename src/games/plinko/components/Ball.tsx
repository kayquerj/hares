import { motion, useAnimation } from 'framer-motion';
import { useEffect } from 'react';
import { soundManager } from '../../../utils/soundManager';

interface BallProps {
  lines: number;
  onFinish: (slotIndex: number, multiplier: number) => void;
  multipliers: number[];
  startDelay?: number;
  seed?: number;
}

export function Ball({ lines, onFinish, multipliers, startDelay = 0, seed }: BallProps) {
  const controls = useAnimation();

  useEffect(() => {
    const simulate = async () => {
      const newPath: { x: number; y: number }[] = [];
      let position = lines / 2;

      await new Promise((resolve) => setTimeout(resolve, startDelay));

      for (let row = 0; row <= lines; row++) {
        const y = 50 + row * 40;
        const x = 50 + position * 40 - lines * 20;

        newPath.push({ x, y });

        if (row < lines) {
          const randomValue = seed !== undefined ? ((seed + row) % 100) / 100 : Math.random();
          const directionBias = position > lines / 2 ? -0.05 : 0.05;
          const direction = randomValue + directionBias > 0.5 ? 1 : -1;
          position += direction * 0.5;

          position = Math.max(0, Math.min(lines, position));

          soundManager.play('ping');
        }
      }

      await controls.start({
        x: newPath.map((p) => p.x),
        y: newPath.map((p) => p.y),
        transition: {
          duration: newPath.length * 0.12,
          ease: 'easeInOut',
        },
      });

      const finalSlot = Math.round(position);
      const slotIndex = Math.max(0, Math.min(multipliers.length - 1, finalSlot));
      const multiplier = multipliers[slotIndex];

      onFinish(slotIndex, multiplier);
    };

    simulate();
  }, [lines, multipliers, onFinish, controls, startDelay, seed]);

  return (
    <motion.div
      className="absolute w-4 h-4 bg-brasil-yellow rounded-full shadow-lg border-2 border-white z-10"
      initial={{ x: 50 + (lines / 2) * 40 - lines * 20, y: 30 }}
      animate={controls}
    />
  );
}

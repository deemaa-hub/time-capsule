import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function CapsuleOpenAnimation({ onComplete }) {
  const [lidOpen, setLidOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLidOpen(true), 250);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="capsule-open__scene">
      <motion.div
        className="capsule-open__glow"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: lidOpen ? 1 : 0, scale: lidOpen ? 1.4 : 0.6 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />

      <div className="capsule-open__base">
        <span className="capsule-open__ring" />
      </div>

      <motion.div
        className="capsule-open__lid"
        initial={{ rotateX: 0 }}
        animate={{ rotateX: lidOpen ? -125 : 0 }}
        transition={{
          duration: 0.85,
          ease: [0.34, 1.56, 0.64, 1],
        }}
        onAnimationComplete={() => {
          if (lidOpen) setTimeout(onComplete, 250);
        }}
      >
        <span className="capsule-open__lid-seal" />
      </motion.div>
    </div>
  );
}
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './NotFound.css';

export default function NotFound() {
  return (
    <section className="not-found">
      <motion.div
        className="not-found__seal"
        initial={{ opacity: 0, scale: 0.7, rotate: -10 }}
        animate={{ opacity: 1, scale: 1, rotate: -6 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden="true"
      >
        <span className="not-found__code">404</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
      >
        <p className="not-found__eyebrow">lost in time</p>
        <h1>Page not found</h1>
        <p className="not-found__text">
          This page doesn't exist, or it was moved somewhere we can't
          reach. Let's get you back.
        </p>
        <Link to="/" className="not-found__cta">
          Back to home
        </Link>
      </motion.div>
    </section>
  );
}
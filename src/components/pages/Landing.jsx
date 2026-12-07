import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import CircularProgress from '../shared/CircularProgress';
import './Landing.css';

// Fixed on purpose: the QR should open the live site even when this page
// is viewed from localhost.
const SITE_URL = 'https://time-capsule-b1425.web.app';

const STEPS = [
  {
    title: 'Write it',
    text: 'Start from an occasion like a birthday or a letter to future you, or from a blank page. Add one photo if you like, and keep it for yourself or write it for someone you love.',
  },
  {
    title: 'Pick the day',
    text: 'Choose the exact date and hour it opens. Tomorrow, next year, or a birthday far away.',
  },
  {
    title: 'Seal it',
    text: 'Press the wax seal. You get 24 hours to change your mind, then it stays closed until the day arrives. Share it with a link or a QR code.',
  },
];

// Same names as the occasion cards on the Create page
const IDEAS = [
  {
    tag: 'Future me',
    title: "A letter to who you'll be",
    text: "Say what you hope for, what worries you, what you're proud of today. Meet that person again next year.",
  },
  {
    tag: 'Birthday',
    title: 'A wish for a far-off day',
    text: 'Write it now and open it on the day. The wait is part of the gift.',
  },
  {
    tag: 'Graduation',
    title: 'Before the cap and gown',
    text: "Capture how it feels right now, then read it once you've crossed the finish line.",
  },
  {
    tag: 'New year',
    title: 'The year, on one page',
    text: 'Put the year that just ended in a capsule and read it as the person you become.',
  },
  {
    tag: 'Anniversary',
    title: 'A memory to find again together',
    text: 'Write what you love about right now, and open it on the day you celebrate.',
  },
  {
    tag: 'Read when you need it',
    title: 'A letter for a hard day',
    text: "Remind yourself what you've already been through. Open it when you need the reminder.",
  },
];

const FEATURES = [
  {
    icon: '🔒',
    title: 'Closed until the day',
    text: 'While a capsule is sealed, all anyone sees is a countdown. The message stays out of sight in the app.',
  },
  {
    icon: '⏳',
    title: '24 hours to change your mind',
    text: 'Edit or delete right after sealing. Once the window closes, it is final.',
  },
  {
    icon: '🔗',
    title: 'Link or QR code',
    text: "Share a capsule with a link, or show a QR code that opens it on any phone. Whoever opens it doesn't need an account.",
  },
  {
    icon: '🖼',
    title: 'Your photo, in full',
    text: 'One photo per capsule. When it opens, view it full size and download it.',
  },
  {
    icon: '✎',
    title: 'Writing prompts',
    text: 'Occasion cards give you a place to start. They only change the hint in the message box, never your words.',
  },
  {
    icon: '✉',
    title: 'A nudge when it is ready',
    text: 'A banner greets you when a capsule is about to open or already has. Email reminders are on the roadmap.',
  },
];

const FAQ = [
  {
    q: 'What is Time Capsule?',
    a: 'A small web app for sealing messages and photos that open on a future date you choose.',
  },
  {
    q: 'What are the occasion cards?',
    a: 'Optional writing prompts for a birthday, graduation, anniversary and more. They only change the hint inside the message box. Your text is always yours.',
  },
  {
    q: 'Can I change a capsule after sealing it?',
    a: 'For 24 hours, yes: you can edit or delete it. After that it stays locked until its opening date.',
  },
  {
    q: 'Who can see my capsule?',
    a: 'You, and anyone you send the share link or QR code to. Until the opening date they only see a countdown. Capsules are tied to your account, and only you can edit or delete them.',
  },
  {
    q: 'How do I share a capsule?',
    a: 'Open it and copy the share link, or tap QR code and let someone scan it with their phone. You can also download the QR code as an image.',
  },
  {
    q: 'Can I add a photo, and keep it?',
    a: 'Each capsule holds one message and one photo. It is a deliberate choice: every capsule keeps a single moment. When the capsule opens you can view the photo full size and download it.',
  },
  {
    q: 'Is it free?',
    a: 'Yes. It is a portfolio project, so there is nothing to pay.',
  },
  {
    q: 'Will it email me when a capsule opens?',
    a: 'Not yet. For now you will see a banner on your home page when a capsule is about to open. Email reminders are planned.',
  },
];

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, ease: 'easeOut', delay },
});

export default function Landing() {
  return (
    <div className="landing">
      <section className="landing__hero">
        <div className="landing__hero-text">
          <motion.p
            className="landing__eyebrow"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            a letter, sealed against time
          </motion.p>

          <motion.h1
            className="landing__title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
          >
            Write today.
            <br />
            <span className="landing__title-accent">Read tomorrow.</span>
          </motion.h1>

          <motion.p
            className="landing__lede"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut', delay: 0.25 }}
          >
            Seal a message or a photo for yourself or someone you love. Pick
            the day and the hour, and it stays closed until then.
          </motion.p>

          <motion.div
            className="landing__cta-row"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut', delay: 0.4 }}
          >
            <Link to="/signup" className="landing__cta">
              Create your first capsule
            </Link>
            <Link to="/login" className="landing__link">
              I already have an account
            </Link>
          </motion.div>
        </div>

        <div className="landing__visual" aria-hidden="true">
          <motion.div
            className="landing__seal"
            initial={{ opacity: 0, scale: 0.7, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: -6, y: [0, -10, 0] }}
            transition={{
              duration: 0.9,
              ease: [0.16, 1, 0.3, 1],
              delay: 0.2,
              y: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 },
            }}
          >
            <svg viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="92" fill="var(--seal)" opacity="0.9" />
              <circle
                cx="100"
                cy="100"
                r="92"
                fill="none"
                stroke="var(--amber)"
                strokeWidth="1.5"
                strokeDasharray="2 6"
              />
              <text
                x="100"
                y="95"
                textAnchor="middle"
                fontFamily="var(--font-display)"
                fontSize="15"
                fill="var(--parchment)"
              >
                SEALED
              </text>
              <text
                x="100"
                y="118"
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fontSize="9"
                letterSpacing="2"
                fill="var(--amber-bright)"
              >
                UNTIL THE DAY
              </text>
            </svg>
          </motion.div>

          <motion.div
            className="landing__sample"
            initial={{ opacity: 0, y: 30, rotate: -3 }}
            animate={{ opacity: 1, y: 0, rotate: -3 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.55 }}
          >
            <span className="landing__sample-tag">sample capsule</span>
            <div className="landing__sample-top">
              <div className="landing__sample-ring">
                <CircularProgress ratio={0.62} size={64} />
                <span className="landing__sample-lock">🔒</span>
              </div>
              <div>
                <p className="landing__sample-title">Still sealed</p>
                <p className="landing__sample-date">Opens in 142 days</p>
              </div>
            </div>
            <div className="landing__sample-count">
              <div className="landing__sample-box">
                <b>142</b>
                <span>days</span>
              </div>
              <div className="landing__sample-box">
                <b>06</b>
                <span>hrs</span>
              </div>
              <div className="landing__sample-box">
                <b>24</b>
                <span>min</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="landing__section">
        <motion.div className="landing__section-head" {...reveal()}>
          <p className="landing__section-eyebrow">how it works</p>
          <h2>Three steps, one long wait</h2>
        </motion.div>

        <ol className="landing__steps">
          {STEPS.map((step, i) => (
            <motion.li
              key={step.title}
              className="landing__step"
              {...reveal(i * 0.12)}
            >
              <span className="landing__step-num">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </motion.li>
          ))}
        </ol>
      </section>

      <div className="landing__band">
        <section className="landing__section">
          <motion.div className="landing__section-head" {...reveal()}>
            <p className="landing__section-eyebrow">occasions</p>
            <h2>What will you seal?</h2>
          </motion.div>

          <div className="landing__ideas">
            {IDEAS.map((idea, i) => (
              <motion.div
                key={idea.title}
                className="landing__idea-wrap"
                {...reveal(i * 0.08)}
              >
                <article className="landing__idea">
                  <span className="landing__idea-tag">{idea.tag}</span>
                  <h3>{idea.title}</h3>
                  <p>{idea.text}</p>
                </article>
              </motion.div>
            ))}
          </div>

          <motion.p className="landing__ideas-note" {...reveal(0.2)}>
            Pick an occasion on the Create page for a writing prompt. You
            still write every word yourself.
          </motion.p>
        </section>
      </div>

      <section className="landing__section">
        <motion.div className="landing__section-head" {...reveal()}>
          <p className="landing__section-eyebrow">the details</p>
          <h2>Simple, and a little bit ceremonial</h2>
        </motion.div>

        <div className="landing__features">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              className="landing__feature"
              {...reveal(i * 0.08)}
            >
              <span className="landing__feature-icon" aria-hidden="true">
                {f.icon}
              </span>
              <div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="landing__section">
        <motion.div className="landing__section-head" {...reveal()}>
          <p className="landing__section-eyebrow">questions</p>
          <h2>Before you seal your first one</h2>
        </motion.div>

        <motion.div className="landing__faq" {...reveal(0.1)}>
          {FAQ.map((item) => (
            <details key={item.q} className="landing__faq-item">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </motion.div>
      </section>

      <section className="landing__final">
        <motion.div className="landing__final-card" {...reveal()}>
          <h2>Your future self is waiting</h2>
          <p>
            It takes a minute to write one. The hard part is the waiting.
          </p>
          <Link to="/signup" className="landing__cta">
            Seal your first capsule
          </Link>

          <div className="landing__qr">
            <div
              className="landing__qr-code"
              role="img"
              aria-label="QR code that opens the Time Capsule website"
            >
              <QRCodeSVG
                value={SITE_URL}
                size={112}
                level="M"
                bgColor="#ffffff"
                fgColor="#161310"
              />
            </div>
            <p className="landing__qr-caption">Scan to try it on your phone</p>
          </div>
        </motion.div>
      </section>

      <footer className="landing__footer">
        <span>Time Capsule · a portfolio project built with React and Firebase</span>
        <span>
          <Link to="/login">Log in</Link> · <Link to="/signup">Create account</Link>
        </span>
      </footer>
    </div>
  );
}
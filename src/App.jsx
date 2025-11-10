import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Smooth scroll helper
const scrollToRef = (ref) => {
  window.scrollTo({
    top: ref.current.offsetTop - 70,
    behavior: 'smooth',
  });
};

// Neon glowing button component
const NeonButton = ({ children, onClick, className = '' }) => (
  <button
    onClick={onClick}
    className={`relative px-6 py-3 font-semibold rounded-md text-black bg-gradient-to-r from-neonBlue via-neonPink to-neonPurple
      shadow-neonBlue hover:shadow-neonPink transition-shadow duration-300
      before:absolute before:inset-0 before:rounded-md before:bg-gradient-to-r before:from-neonBlue before:via-neonPink before:to-neonPurple
      before:blur-lg before:opacity-70 before:-z-10
      ${className}`}
  >
    {children}
  </button>
);

// Typing effect component
const TypingEffect = ({ texts, speed = 150, pause = 1500 }) => {
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [blink, setBlink] = useState(true);
  const [reverse, setReverse] = useState(false);

  useEffect(() => {
    if (index === texts.length) return;

    if (subIndex === texts[index].length + 1 && !reverse) {
      setTimeout(() => setReverse(true), pause);
      return;
    }
    if (subIndex === 0 && reverse) {
      setReverse(false);
      setIndex((prev) => (prev + 1) % texts.length);
      return;
    }

    const timeout = setTimeout(() => {
      setSubIndex((prev) => prev + (reverse ? -1 : 1));
    }, speed);

    return () => clearTimeout(timeout);
  }, [subIndex, index, reverse, texts, speed, pause]);

  // Cursor blink
  useEffect(() => {
    const blinkTimeout = setInterval(() => {
      setBlink((prev) => !prev);
    }, 500);
    return () => clearInterval(blinkTimeout);
  }, []);

  return (
    <h2
      className="text-lg md:text-xl font-poppins text-neonPink select-none"
      aria-label={texts[index]}
    >
      {texts[index].substring(0, subIndex)}
      <span className="inline-block w-1 h-6 bg-neonPink ml-1" style={{ opacity: blink ? 1 : 0 }} />
    </h2>
  );
};

// Collapsible Section Component
const CollapsibleSection = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="mb-8">
      <h3
        onClick={() => setIsOpen((open) => !open)}
        className="cursor-pointer select-none text-2xl md:text-3xl font-orbitron text-neonPurple hover:text-neonPink transition-colors flex items-center justify-between"
      >
        {title}
        <span className="ml-4 text-neonPink font-bold text-3xl">{isOpen ? '−' : '+'}</span>
      </h3>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-4 font-poppins text-gray-300"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

// Neon Card Component
const NeonCard = ({ children, className = '' }) => (
  <motion.div
    whileHover={{ scale: 1.05, boxShadow: '0 0 20px #ff00ff, 0 0 40px #9d00ff' }}
    className={`bg-gradient-to-tr from-[#1a1a1a] to-[#111111] border border-neonPink rounded-lg p-6 shadow-neonPink cursor-pointer transition-shadow duration-300 ${className}`}
  >
    {children}
  </motion.div>
);

// Navbar Component
const Navbar = ({ sectionsRefs }) => {
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const scrollPos = window.scrollY + 80;
      for (const key in sectionsRefs) {
        const ref = sectionsRefs[key];
        if (ref.current) {
          const offsetTop = ref.current.offsetTop;
          const offsetHeight = ref.current.offsetHeight;
          if (scrollPos >= offsetTop && scrollPos < offsetTop + offsetHeight) {
            setActive(key);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, [sectionsRefs]);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-black/60 border-b border-neonPurple transition-all duration-500 ${
        scrolled ? 'shadow-neonPurple' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center font-orbitron text-neonBlue text-lg select-none">
        <div className="font-bold text-xl cursor-default">Priyankaa</div>
        <ul className="hidden md:flex space-x-8">
          {Object.keys(sectionsRefs).map((key) => (
            <li
              key={key}
              onClick={() => scrollToRef(sectionsRefs[key])}
              className={`cursor-pointer hover:text-neonPink transition-colors ${
                active === key ? 'text-neonPink font-semibold' : ''
              }`}
            >
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </li>
          ))}
        </ul>
        {/* Mobile menu can be added here if needed */}
      </div>
    </nav>
  );
};

// Animated Background Lines/Particles
const AnimatedBackground = () => {
  // Simple animated vertical neon lines
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute top-0 bottom-0 w-[2px] bg-gradient-to-b from-neonBlue via-neonPink to-neonPurple opacity-20 rounded"
          style={{ left: `${(i * 5) + 2}%` }}
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 6, repeat: Infinity, delay: i * 0.3 }}
        />
      ))}
    </div>
  );
};

export default function App() {
  // Refs for smooth scroll
  const homeRef = useRef(null);
  const aboutRef = useRef(null);
  const skillsRef = useRef(null);
  const experienceRef = useRef(null);
  const projectsRef = useRef(null);
  const hackathonsRef = useRef(null);
  const certificationsRef = useRef(null);
  const educationRef = useRef(null);
  const contactRef = useRef(null);

  const sectionsRefs = {
    home: homeRef,
    about: aboutRef,
    skills: skillsRef,
    experience: experienceRef,
    projects: projectsRef,
    hackathons: hackathonsRef,
    certifications: certificationsRef,
    education: educationRef,
    contact: contactRef,
  };

  return (
    <div
      className="min-h-screen font-poppins bg-gradient-to-b from-darkBgStart to-darkBgEnd text-gray-300 relative"
      style={{ scrollBehavior: 'smooth' }}
    >
      <AnimatedBackground />
      <Navbar sectionsRefs={sectionsRefs} />

      <main className="max-w-5xl mx-auto px-6 pt-24 pb-16 space-y-20">
        {/* Home Section */}
        <section ref={homeRef} id="home" className="text-center">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="text-4xl md:text-6xl font-orbitron font-extrabold text-neonBlue drop-shadow-[0_0_10px_#00f7ff]"
          >
            Hi, I’m Priyankaa 👋 | Aspiring Data Scientist & AI Engineer
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1 }}
            className="mt-4"
          >
            <TypingEffect
              texts={[
                'Turning Data into Insights',
                'Full-Stack Innovator',
                'Cloud Explorer',
              ]}
            />
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="mt-6 max-w-xl mx-auto text-lg md:text-xl text-gray-400"
          >
            Passionate about solving real-world problems with AI, Data Science, and innovative applications.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 3, duration: 0.5 }}
            className="mt-8"
          >
            <NeonButton onClick={() => scrollToRef(aboutRef)}>
              Explore My Portfolio
            </NeonButton>
          </motion.div>
        </section>

        {/* About Section */}
        <section ref={aboutRef} id="about">
          <CollapsibleSection title="About Me" defaultOpen>
            <p>
              I’m a B.Tech CSE (AI & Data Science) student with hands-on experience in full-stack development, AI-driven projects, and data analytics. My passion lies in building scalable, intelligent solutions and contributing to impactful innovations.
            </p>
          </CollapsibleSection>
        </section>

        {/* Skills Section */}
        <section ref={skillsRef} id="skills">
          <CollapsibleSection title="Skills">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-orbitron text-neonBlue mb-2">Languages</h4>
                <ul className="list-disc list-inside text-gray-300">
                  <li>Python</li>
                  <li>Java</li>
                  <li>SQL</li>
                  <li>PHP</li>
                  <li>JavaScript</li>
                </ul>
              </div>
              <div>
                <h4 className="font-orbitron text-neonPink mb-2">Frameworks</h4>
                <ul className="list-disc list-inside text-gray-300">
                  <li>TensorFlow</li>
                  <li>Scikit-learn</li>
                  <li>Flask</li>
                  <li>React</li>
                </ul>
              </div>
              <div>
                <h4 className="font-orbitron text-neonPurple mb-2">Databases</h4>
                <ul className="list-disc list-inside text-gray-300">
                  <li>MongoDB</li>
                  <li>MySQL</li>
                  <li>PostgreSQL</li>
                </ul>
              </div>
              <div>
                <h4 className="font-orbitron text-neonBlue mb-2">Tools & Platforms</h4>
                <ul className="list-disc list-inside text-gray-300">
                  <li>Docker</li>
                  <li>Git</li>
                  <li>Tableau</li>
                  <li>Power BI</li>
                  <li>AWS</li>
                  <li>IBM Cloud</li>
                </ul>
              </div>
              <div>
                <h4 className="font-orbitron text-neonPink mb-2">Soft Skills</h4>
                <ul className="list-disc list-inside text-gray-300">
                  <li>Communication</li>
                  <li>Problem Solving</li>
                  <li>Collaboration</li>
                  <li>Adaptability</li>
                </ul>
              </div>
            </div>
          </CollapsibleSection>
        </section>

        {/* Experience Section */}
        <section ref={experienceRef} id="experience">
          <CollapsibleSection title="Experience">
            <div className="space-y-6">
              <div>
                <h4 className="font-orbitron text-neonBlue text-xl">ICMR-NIE (Jun–Jul 2025) – Data Science Intern</h4>
                <ul className="list-disc list-inside text-gray-300 ml-4 mt-1">
                  <li>Built interactive dashboards, performed EDA, delivered insights.</li>
                </ul>
              </div>
              <div>
                <h4 className="font-orbitron text-neonPink text-xl">CodSoft (Jul–Aug 2024) – Full-Stack Development Intern</h4>
                <ul className="list-disc list-inside text-gray-300 ml-4 mt-1">
                  <li>Developed responsive web app with authentication & CRUD.</li>
                </ul>
              </div>
            </div>
          </CollapsibleSection>
        </section>

        {/* Projects Section */}
        <section ref={projectsRef} id="projects">
          <CollapsibleSection title="Projects">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
              <NeonCard>
                <h5 className="font-orbitron text-neonBlue text-lg mb-2 flex items-center gap-2">
                  IBM Project – Synchronous Music Platform 🎶
                </h5>
                <p className="text-gray-300 text-sm">
                  Real-time multi-user streaming app with Flask + MongoDB
                </p>
              </NeonCard>
              <NeonCard>
                <h5 className="font-orbitron text-neonPink text-lg mb-2 flex items-center gap-2">
                  WeaveSilk-Inspired Web App 🎨
                </h5>
                <p className="text-gray-300 text-sm">
                  Symmetrical art generator using Canvas API
                </p>
              </NeonCard>
              <NeonCard>
                <h5 className="font-orbitron text-neonPurple text-lg mb-2 flex items-center gap-2">
                  Steganography for Secure Communications 🔐
                </h5>
                <p className="text-gray-300 text-sm">
                  Secure image-based data hiding with Python & OpenCV
                </p>
              </NeonCard>
            </div>
          </CollapsibleSection>
        </section>

        {/* Hackathons Section */}
        <section ref={hackathonsRef} id="hackathons">
          <CollapsibleSection title="Hackathons">
            <motion.ul
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                visible: { transition: { staggerChildren: 0.3 } },
                hidden: {},
              }}
              className="relative border-l-2 border-neonPink ml-4"
            >
              {[
                {
                  year: 2025,
                  location: 'Bengaluru',
                  name: 'IBM Expert Labs National Hackathon',
                  desc: 'Built AI-driven solutions',
                },
                {
                  year: 2025,
                  location: 'Virtual',
                  name: 'H2Skill HackAI Thon',
                 
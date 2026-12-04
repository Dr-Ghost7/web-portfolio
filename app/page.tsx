import { GITHUB_USERNAME } from '@/lib/github';
import { IntroGate } from '@/components/IntroGate';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { CyberParticles } from '@/components/CyberParticles';
import { CyberDivider } from '@/components/CyberDivider';
import { DigitalHazardTape } from '@/components/DigitalHazardTape';
import { ProjectsDeck } from '@/components/ProjectsDeck';
import { SkillMatrix } from '@/components/SkillMatrix';
import { TerminalContact } from '@/components/TerminalContact';
import { Footer } from '@/components/Footer';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col bg-[#060608] selection:bg-[#fcee0a] selection:text-black relative">
      {/* Interactive Slide/Tap Intro Unlock Gate */}
      <IntroGate />

      {/* Full-viewport ambient cyber particles (lightweight, runs across the entire page) */}
      <CyberParticles />

      {/* Decluttered Top Navigation Bar */}
      <Navbar githubLogin={GITHUB_USERNAME} />

      {/* Clutter-Free Hero Section */}
      <Hero />

      {/* Digital Police / Hazard Tape Marquee with Arrow Edges (Hero -> Projects Gateway) */}
      <DigitalHazardTape />

      {/* Projects Showcase (Technical Works & Creative Works) */}
      <ProjectsDeck />

      {/* Section Transition Gap: Projects -> Skills */}
      <CyberDivider />

      {/* Core Competencies Matrix */}
      <SkillMatrix />

      {/* Section Transition Gap: Skills -> Contact */}
      <CyberDivider />

      {/* Interactive Contact Shell */}
      <TerminalContact />

      {/* Footer */}
      <Footer />
    </main>
  );
}

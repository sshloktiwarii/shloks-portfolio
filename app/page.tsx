'use client';

import React, { useState, useEffect } from 'react';
import SiteHeader from '@/components/SiteHeader';
import Hero from '@/components/Hero';
import StackMarquee from '@/components/StackMarquee';
import EngineeringWorkbench from '@/components/EngineeringWorkbench';
import WorkStage from '@/components/WorkStage';
import PhilosophySection from '@/components/PhilosophySection';
import ExperienceMatrix from '@/components/ExperienceMatrix';
import MagneticCTA from '@/components/MagneticCTA';
import SiteFooter from '@/components/SiteFooter';
import ProjectDrawer from '@/components/ProjectDrawer';
import ResumeDock from '@/components/ResumeDock';
import ContactModal from '@/components/ContactModal';
import { PROJECTS_DATA, EXPERIENCE_DATA } from '@/lib/projects-data';
import { ProjectItem } from '@/lib/types';
import { soundEngine } from '@/lib/audio';

export default function Home() {
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(false);
  const [workbenchProjectId, setWorkbenchProjectId] = useState<string>(
    PROJECTS_DATA[0]?.id || 'proj-01'
  );
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);
  const [contactOpen, setContactOpen] = useState<boolean>(false);

  useEffect(() => {
    const saved = window.sessionStorage.getItem('portfolio_theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('theme-dark');
      setIsDarkTheme(true);
    }
  }, []);

  const handleToggleTheme = () => {
    const next = !isDarkTheme;
    setIsDarkTheme(next);
    document.documentElement.classList.toggle('theme-dark', next);
    window.sessionStorage.setItem('portfolio_theme', next ? 'dark' : 'light');
  };

  useEffect(() => {
    const handleKeyShortcut = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        soundEngine.playDockSwoosh();
        setResumeOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyShortcut);
    return () => window.removeEventListener('keydown', handleKeyShortcut);
  }, []);

  return (
    <>
      <SiteHeader
        isDarkTheme={isDarkTheme}
        onToggleTheme={handleToggleTheme}
        onOpenResume={() => setResumeOpen(true)}
        onOpenContact={() => setContactOpen(true)}
      />

      <main className="overflow-x-clip w-full max-w-full bg-paper text-ink">
        <Hero
          projects={PROJECTS_DATA}
          onSelectWorkbenchProject={setWorkbenchProjectId}
          onOpenResume={() => setResumeOpen(true)}
          onOpenContact={() => setContactOpen(true)}
        />

        <StackMarquee />

        <EngineeringWorkbench
          projects={PROJECTS_DATA}
          selectedProjectId={workbenchProjectId}
          onSelectProjectId={setWorkbenchProjectId}
          onInspectBlueprint={setSelectedProject}
          isDarkTheme={isDarkTheme}
        />

        <WorkStage
          projects={PROJECTS_DATA}
          onInspectBlueprint={setSelectedProject}
          onOpenInWorkbench={setWorkbenchProjectId}
        />

        <PhilosophySection />

        <ExperienceMatrix experience={EXPERIENCE_DATA} />

        <MagneticCTA
          onOpenContact={() => setContactOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
        />
      </main>

      <SiteFooter />

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <ResumeDock
        isOpen={resumeOpen}
        onClose={() => setResumeOpen(false)}
      />

      <ContactModal
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
      />
    </>
  );
}

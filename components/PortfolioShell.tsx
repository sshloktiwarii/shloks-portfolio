'use client';

import React, { useState, useEffect, useMemo, useCallback, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import SiteHeader from '@/components/SiteHeader';
import Hero from '@/components/Hero';
import EngineeringWorkbench, { WorkbenchMode } from '@/components/EngineeringWorkbench';
import ExperienceMatrix from '@/components/ExperienceMatrix';
import AvailabilityBand from '@/components/AvailabilityBand';
import ProjectDrawer from '@/components/ProjectDrawer';
import ResumeDock from '@/components/ResumeDock';
import ContactModal from '@/components/ContactModal';
import { CommandPalette, CommandItem, ShortcutHelpModal } from '@/components/TactileChrome';
import { ProjectItem, ExperienceEntry } from '@/lib/types';
import { soundEngine } from '@/lib/audio';

const World3DStage = dynamic(() => import('@/components/World3DStage'), {
  ssr: false,
  loading: () => (
    <section
      id="projects"
      className="border-b border-rule bg-paper py-16 arch-shell"
      aria-label="Loading 3D project rail"
    >
      <p className="font-mono text-xs text-muted">Loading 3D project rail...</p>
    </section>
  ),
});

interface PortfolioShellProps {
  projects: ProjectItem[];
  experience: ExperienceEntry[];
  notesSlot: React.ReactNode;
  footerSlot: React.ReactNode;
}

export default function PortfolioShell({
  projects,
  experience,
  notesSlot,
  footerSlot,
}: PortfolioShellProps) {
  const [themeRevision, setThemeRevision] = useState<number>(0);
  const subscribeTheme = useCallback(() => () => {}, []);
  const isDarkTheme = useSyncExternalStore(
    subscribeTheme,
    () => (themeRevision >= 0 ? document.documentElement.classList.contains('theme-dark') : false),
    () => false
  );
  const [workbenchMode, setWorkbenchMode] = useState<WorkbenchMode>('ast');
  const [highlightedProjectIdx, setHighlightedProjectIdx] = useState<number>(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);
  const [contactOpen, setContactOpen] = useState<boolean>(false);
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  // WCAG 2.1.4: bare single-key shortcuts stay off until enabled; ⌘K/Ctrl+K always works.
  const [singleKeyEnabled, setSingleKeyEnabled] = useState<boolean>(false);

  const handleToggleTheme = useCallback(() => {
    const next = !document.documentElement.classList.contains('theme-dark');
    document.documentElement.classList.toggle('theme-dark', next);
    try {
      window.localStorage.setItem('portfolio_theme', next ? 'dark' : 'light');
    } catch {
      // Storage unavailable.
    }
    setThemeRevision((r) => r + 1);
  }, []);

  const jumpTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const anyDialogOpen = Boolean(
    selectedProject || resumeOpen || contactOpen || paletteOpen || shortcutsOpen
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inEditable =
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        soundEngine.playMechanicalClick();
        setSelectedProject(null);
        setResumeOpen(false);
        setContactOpen(false);
        setShortcutsOpen(false);
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (!singleKeyEnabled || inEditable || e.metaKey || e.ctrlKey || e.altKey || anyDialogOpen) {
        return;
      }

      const k = e.key.toLowerCase();
      if (e.key === '/') {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
      } else if (k === 'r') {
        e.preventDefault();
        setResumeOpen(true);
      } else if (k === 'c') {
        e.preventDefault();
        setContactOpen(true);
      } else if (k === 't') {
        e.preventDefault();
        handleToggleTheme();
      } else if (k === 'm') {
        e.preventDefault();
        soundEngine.toggleMute();
      } else if (k === 'j' && projects.length > 0) {
        e.preventDefault();
        setHighlightedProjectIdx((prev) => (prev + 1) % projects.length);
      } else if (k === 'k' && projects.length > 0) {
        e.preventDefault();
        setHighlightedProjectIdx((prev) => (prev - 1 + projects.length) % projects.length);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [anyDialogOpen, handleToggleTheme, projects.length, singleKeyEnabled]);

  const commandItems: CommandItem[] = useMemo(
    () => [
      { id: 'nav-top', label: 'Top', category: 'Navigation', hint: '#top', action: () => jumpTo('top') },
      { id: 'nav-projects', label: 'Projects (8)', category: 'Navigation', hint: '#projects', action: () => jumpTo('projects') },
      { id: 'nav-lab', label: 'Workbench', category: 'Navigation', hint: '#workbench', action: () => jumpTo('workbench') },
      { id: 'nav-exp', label: 'Experience', category: 'Navigation', hint: '#experience', action: () => jumpTo('experience') },
      { id: 'lab-ast', label: 'Cache matcher', category: 'Lab', action: () => { setWorkbenchMode('ast'); jumpTo('workbench'); } },
      { id: 'lab-cli', label: 'CLI samples', category: 'Lab', action: () => { setWorkbenchMode('cli'); jumpTo('workbench'); } },
      ...projects.map((p, i) => ({
        id: `proj-${p.id}`,
        label: `${p.shortName} blueprint`,
        category: 'Projects' as const,
        hint: p.metrics[0]?.value,
        action: () => {
          setHighlightedProjectIdx(i);
          setSelectedProject(p);
        },
      })),
      { id: 'act-resume', label: 'Resume', category: 'Actions', action: () => setResumeOpen(true) },
      { id: 'act-contact', label: 'Contact', category: 'Actions', action: () => setContactOpen(true) },
      { id: 'act-curl', label: 'Copy curl resume.txt', category: 'Actions', action: () => { void navigator.clipboard?.writeText('curl -sL https://shloktiwari.dev/resume.txt').catch(() => {}); } },
      { id: 'act-theme', label: isDarkTheme ? 'Switch to light theme' : 'Switch to dark theme', category: 'Actions', action: handleToggleTheme },
      { id: 'act-sound', label: 'Toggle UI sound', category: 'Actions', action: () => { soundEngine.toggleMute(); } },
      { id: 'act-chords', label: singleKeyEnabled ? 'Turn off single-key shortcuts' : 'Turn on single-key shortcuts (R/C/T/J/K)', category: 'Actions', action: () => setSingleKeyEnabled((v) => !v) },
      { id: 'act-help', label: 'Keyboard shortcuts', category: 'Actions', action: () => setShortcutsOpen(true) },
    ],
    [handleToggleTheme, isDarkTheme, jumpTo, projects, singleKeyEnabled]
  );

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <SiteHeader
        onOpenResume={() => setResumeOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main id="main" tabIndex={-1} className="overflow-x-clip w-full max-w-full bg-paper text-ink outline-none">
        <Hero
          projects={projects}
          onJumpToProject={(idx) => {
            if (idx === highlightedProjectIdx) jumpTo('projects');
            setHighlightedProjectIdx(idx);
          }}
          onOpenResume={() => setResumeOpen(true)}
        />

        <World3DStage
          projects={projects}
          highlightedProjectId={projects[highlightedProjectIdx]?.id}
          isDarkTheme={isDarkTheme}
          onInspectBlueprint={setSelectedProject}
          onJumpToLab={(mode) => {
            setWorkbenchMode(mode);
            jumpTo('workbench');
          }}
        />

        <EngineeringWorkbench
          activeMode={workbenchMode}
          onModeChange={setWorkbenchMode}
        />

        {notesSlot}

        <ExperienceMatrix experience={experience} />

        <AvailabilityBand
          onOpenContact={() => setContactOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
        />
      </main>

      {footerSlot}

      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} items={commandItems} />
      <ShortcutHelpModal
        isOpen={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        singleKeyEnabled={singleKeyEnabled}
        onToggleSingleKey={() => setSingleKeyEnabled((v) => !v)}
      />
      <ProjectDrawer project={selectedProject} onClose={() => setSelectedProject(null)} />
      <ResumeDock isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  );
}

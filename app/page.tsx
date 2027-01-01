import React from 'react';
import PortfolioShell from '@/components/PortfolioShell';
import PhilosophySection from '@/components/PhilosophySection';
import SiteFooter from '@/components/SiteFooter';
import { PROJECTS_DATA, EXPERIENCE_DATA } from '@/lib/projects-data';

export default function HomePage() {
  return (
    <PortfolioShell
      projects={PROJECTS_DATA}
      experience={EXPERIENCE_DATA}
      notesSlot={<PhilosophySection />}
      footerSlot={<SiteFooter />}
    />
  );
}

'use client';

import React from 'react';
import { ProjectItem } from '@/lib/types';
import ProjectShowcaseGrid from './ProjectShowcaseGrid';

interface WorkStageProps {
  projects: ProjectItem[];
  onInspectBlueprint: (project: ProjectItem) => void;
  onOpenInWorkbench: (projectId: string) => void;
}

export default function WorkStage({
  projects,
  onInspectBlueprint,
  onOpenInWorkbench,
}: WorkStageProps) {
  return (
    <ProjectShowcaseGrid
      projects={projects}
      onInspectBlueprint={onInspectBlueprint}
      onOpenInWorkbench={onOpenInWorkbench}
    />
  );
}

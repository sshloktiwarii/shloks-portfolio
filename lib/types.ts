export interface ProjectMetric {
  label: string;
  value: string;
  qualifier?: string;
}

export interface PipeStage {
  id: string;
  label: string;
  role: string;
  timing: string;
  sampleInput: string;
  sampleOutput: string;
}

export interface CodeBlueprint {
  language: string;
  filename: string;
  summary: string;
  code: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  shortName: string;
  title: string;
  subtitle: string;
  category: 'AI Infrastructure' | 'Developer Tools' | 'Web & 3D';
  year: string;
  bentoSpan: string;
  problem: string;
  summary: string;
  outcome: string;
  architectureDetails: string[];
  pipeStages: PipeStage[];
  metrics: ProjectMetric[];
  techStack: string[];
  codeBlueprint: CodeBlueprint;
  githubUrl?: string;
  repoStatus: string;
  wireframeShape: 'icosahedron' | 'torus' | 'octahedron' | 'tetrahedron';
}

export interface ExperienceEntry {
  period: string;
  role: string;
  organization: string;
  location: string;
  track: 'ai-systems' | 'education';
  summary: string;
  highlights: string[];
  techTags: string[];
}

export interface DeveloperPillar {
  id: string;
  index: string;
  title: string;
  tagline: string;
  summary: string;
  evidence: string[];
  techFocus: string[];
}

export interface CLICommandSpec {
  command: string;
  project: string;
  summary: string;
  outputLines: string[];
}

export interface TrajectoryBeat {
  id: string;
  label: string;
  title: string;
  body: string;
}

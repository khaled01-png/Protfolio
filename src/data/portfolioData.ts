export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  technologies: string[];
  image: string;
  imageAlt: string;
  architectureLayers: {
    label: string;
    detail: string;
  }[];
  scopeNotes: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  focus: string[];
  summary: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  summary: string;
  items: string[];
}

export interface ProjectContent {
  title: string;
  titleSmall: string[];
  url: string;
  description: string;
  scope: string[];
  attributes: { role: string };
  distinctions: string[];
  images: string[];
}

export interface LabContent {
  title: string;
  url: string;
  image: string;
  imageMini: string;
}

interface SocialLink {
  name: string;
  url: string;
  align: 'left' | 'right';
}

export interface JukeboxTrack {
  id: number;
  title: string;
  url: string;
  artwork: string;
  durationMs: number;
}

export interface WorldContent {
  labUrl: string;
  resumeUrl: string;
  keywords: string[];
  profile: string[];
  projects: ProjectContent[];
  lab: LabContent[];
  social: SocialLink[];
  tracks: JukeboxTrack[];
}

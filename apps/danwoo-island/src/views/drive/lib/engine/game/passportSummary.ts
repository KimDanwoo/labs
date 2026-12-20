import { worldAsset } from '@views/drive/config/worldAsset';
import content from '@views/drive/lib/engine/data/danwoo';
import type { PassportLink, PassportSummary } from '@views/drive/model/store/passportStore';

const GITHUB_HOST = 'github.com';
const IMAGE_DIRECTORY = 'danwoo/';
const LINK_LABEL = { resume: '이력서', github: 'GitHub', lab: 'Danwoo Lab' } as const;

function isGithub(url: string): boolean {
  return URL.canParse(url) && new URL(url).hostname === GITHUB_HOST;
}

export function passportSummary(): PassportSummary {
  const github = content.social.find(({ url }) => isGithub(url));
  const links: PassportLink[] = [{ label: LINK_LABEL.resume, url: content.resumeUrl }];
  if (github) links.push({ label: LINK_LABEL.github, url: github.url });
  links.push({ label: LINK_LABEL.lab, url: content.labUrl });
  return {
    keywords: content.keywords,
    lines: content.profile,
    projects: content.projects.map(({ title, description, scope, url, images }) => ({
      title,
      description,
      scope,
      url,
      image: worldAsset(`${IMAGE_DIRECTORY}${images[0] ?? ''}`),
    })),
    links,
  };
}

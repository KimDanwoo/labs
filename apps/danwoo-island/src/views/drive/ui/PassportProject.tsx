import type { PassportProject as Project } from '@views/drive/model/store/passportStore';
import { LineIcon } from '@views/drive/ui/LineIcon';

interface PassportProjectProps {
  project: Project;
}

export function PassportProject({ project }: PassportProjectProps) {
  return (
    <li>
      <a className="passport-project card" href={project.url} target="_blank" rel="noopener noreferrer">
        <img className="passport-project-image" src={project.image} alt="" loading="lazy" />
        <span className="passport-project-body">
          <strong className="passport-project-title">
            {project.title}
            <LineIcon name="external" />
          </strong>
          <span className="label">{project.description}</span>
          <span className="passport-project-scope">{project.scope.join(' · ')}</span>
        </span>
      </a>
    </li>
  );
}

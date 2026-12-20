import { iconShape } from '@views/drive/lib/iconShape';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

export function lineIcon(name: string, className = 'icon'): SVGSVGElement {
  const shape = iconShape(name);
  if (!shape) throw new Error(`Missing line icon: ${name}`);
  const svg = document.createElementNS(SVG_NAMESPACE, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('viewBox', shape.viewBox);
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NAMESPACE, 'path');
  path.setAttribute('d', shape.path);
  svg.append(path);
  return svg;
}

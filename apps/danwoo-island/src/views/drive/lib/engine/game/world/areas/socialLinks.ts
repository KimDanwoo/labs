import content from '@views/drive/lib/engine/data/danwoo';
import { SOCIAL_POINT_KEY } from '@views/drive/lib/engine/game/islandPlaces';
import type { Area } from '@views/drive/lib/engine/game/world/areas/area';
import { interactButtons } from '@views/drive/lib/engine/game/world/areas/areaPoint';
import { LINK_ELEVATION, LINK_FRONT, LINK_MODELS } from '@views/drive/lib/engine/game/world/areas/socialAreaConfig';
import { signLift } from '@views/drive/lib/engine/game/world/areas/socialSigns';

const LINK_REACH = 3.8;

export function createSocialLinks(area: Area): void {
  for (const link of content.social) {
    const modelName = LINK_MODELS.get(link.name);
    const object = area.objects.items.find((item) => item.visual?.object3D.name === modelName);
    if (!object?.visual) continue;
    const { position: signPosition, quaternion } = object.visual.object3D;
    const position = signPosition.clone().add(LINK_FRONT.clone().applyQuaternion(quaternion));
    position.y = LINK_ELEVATION + signLift(object.visual.object3D.name);
    area.game.interactivePoints.create({
      position,
      text: link.name,
      place: SOCIAL_POINT_KEY,
      reach: LINK_REACH,
      align: link.align === 'left' ? 'left' : 'right',
      state: 'concealed',
      onInteract: () => window.open(link.url, '_blank', 'noopener,noreferrer'),
      ...interactButtons(area),
    });
  }
}

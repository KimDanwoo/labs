'use client';

import { GameHeading } from '@entities/game-catalog';
import { GameLayout } from '@shared/ui/game-layout';
import { NonogramGame } from '@views/nonogram/ui/nonogramGame';

export function NonogramPage() {
  return (
    <NonogramGame.Root>
      <GameLayout.Root>
        <GameHeading game="nonogram" />
        <GameLayout.Status>
          <NonogramGame.Timer />
        </GameLayout.Status>
        <GameLayout.Board>
          <NonogramGame.Board />
          <NonogramGame.Mode />
        </GameLayout.Board>
        <GameLayout.Panel>
          <NonogramGame.Level />
          <NonogramGame.Controls />
          <NonogramGame.Rule />
        </GameLayout.Panel>
      </GameLayout.Root>
      <NonogramGame.ResultSheet />
      <NonogramGame.ConfirmSheet />
    </NonogramGame.Root>
  );
}

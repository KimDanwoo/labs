import { ConfirmSheet } from '@views/nonogram/ui/ConfirmSheet';
import { GameControls } from '@views/nonogram/ui/GameControls';
import { GameTimer } from '@views/nonogram/ui/GameTimer';
import { LevelSwitch } from '@views/nonogram/ui/LevelSwitch';
import { MarkModeSwitch } from '@views/nonogram/ui/MarkModeSwitch';
import { NonogramBoard } from '@views/nonogram/ui/NonogramBoard';
import { NonogramRoot } from '@views/nonogram/ui/NonogramRoot';
import { NonogramRule } from '@views/nonogram/ui/NonogramRule';
import { ResultSheet } from '@views/nonogram/ui/ResultSheet';

export const NonogramGame = {
  Root: NonogramRoot,
  Timer: GameTimer,
  Board: NonogramBoard,
  Mode: MarkModeSwitch,
  Level: LevelSwitch,
  Controls: GameControls,
  Rule: NonogramRule,
  ResultSheet,
  ConfirmSheet,
};

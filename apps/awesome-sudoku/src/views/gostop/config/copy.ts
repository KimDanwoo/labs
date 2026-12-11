import { LEVEL } from '@views/gostop/config/ai';
import { CARD_KIND } from '@views/gostop/config/cards';
import { CHOICE_SOURCE, TURN_EVENT, WIN_KIND } from '@views/gostop/config/game';
import { DAILY_BONUS, RELIEF_MONEY, RIVAL_MONEY, STAKES } from '@views/gostop/config/money';
import {
  CHAIN_PPUK_POINTS,
  CHONGTONG_SCORE,
  DRAW_CARRY_MULTIPLIER,
  FIRST_PPUK_POINTS,
  MAX_CARRY,
  THREE_PPUK_COUNT,
  THREE_PPUK_SCORE,
  WIN_SCORE,
} from '@views/gostop/config/score';
import { REMATCH_MONEY_PERCENT, STAGES, STORY_RELIEF_POINTS, STORY_TIP_PERCENT } from '@views/gostop/config/story';
import type { Level } from '@views/gostop/model/types/ai';
import type { Bak, CardKind, ChoiceSource, TurnEvent, WinKind } from '@views/gostop/model/types/gostop';
import type { RungState } from '@views/gostop/model/types/storyView';
import type {
  BakRisk,
  CardMark,
  GameStatus,
  GukjinBlock,
  GukjinShift,
  HandCardState,
  JokboKey,
  MoneyFlow,
  Outcome,
  ScorePart,
} from '@views/gostop/model/types/view';

const MAN = 10_000;
const manWon = (amount: number): string => `${amount / MAN}만 원`;

export const GOSTOP_COPY = {
  tableLabel: '맞고 판',
  floorLabel: '바닥 패',
  handLabel: '내 손패',
  capturedLabel: '내가 먹은 패',
  rivalHand: '장',
  cardUnit: '장',
  matchHint: '바닥과 짝',
  bonusHint: '내면 바로 얻고 한 장을 더 받아요',
  bonusCue: '보너스패는 내면 한 장 더!',
  deckLabel: '더미',
  deal: '패 돌리기',
  dealHint: '패를 돌리면 내가 먼저 내요',
  newGame: '새 판',
  playAgain: '다시 하기',
  go: '고',
  stop: '스톱',
  decideTitle: '고? 스톱?',
  decideReopen: '고·스톱 고르기 다시 열기',
  chongtongReopen: '총통 고르기 다시 열기',
  decideNow: '지금 점수',
  decideStop: '스톱하면',
  decideGo: '하면',
  points: '점',
  goUnit: '고',
  turnMe: '내가',
  ruleTitle: '맞고 규칙',
  ruleCaption: '같은 달끼리 짝을 맞춰 먼저 7점',
} as const;

export const STATUS_TEXT: Record<GameStatus, string> = {
  ready: '패를 돌려요',
  rivalTurn: '상대 차례',
  myTurn: '내 차례예요',
  choosing: '패를 골라요',
  deciding: '고? 스톱?',
  chongtong: '총통!',
  over: '',
};

export const OUTCOME_TITLE: Record<Outcome, string> = {
  win: '이겼어요!',
  lose: '졌어요',
  draw: '나가리',
};

export const RESULT_POINTS_LABEL: Record<Exclude<Outcome, 'lose'>, string> = {
  win: '내 최종 점수',
  draw: '',
};

export const KIND_LABEL: Record<CardKind, string> = {
  [CARD_KIND.GWANG]: '광',
  [CARD_KIND.YEOL]: '열끗',
  [CARD_KIND.TTI]: '띠',
  [CARD_KIND.PI]: '피',
};

export const BONUS_LABEL = {
  prefix: '보너스',
  ssangPi: '쌍피',
  threePi: '쓰리피',
} as const;

export const MARK_LABEL: Record<CardMark, string> = {
  gwang: '광',
  rainGwang: '비광',
  godori: '고도리 열끗',
  yeol: '열끗',
  hong: '홍단 띠',
  cheong: '청단 띠',
  cho: '초단 띠',
  plain: '띠',
  ssangPi: '쌍피',
  pi: '피',
};

export const EVENT_LABEL: Record<TurnEvent, string> = {
  [TURN_EVENT.JJOK]: '쪽',
  [TURN_EVENT.PPUK]: '뻑',
  [TURN_EVENT.SHAKE]: '흔들기',
  [TURN_EVENT.BOMB]: '폭탄',
  [TURN_EVENT.TTADAK]: '따닥',
  [TURN_EVENT.COLLECT]: '뻑 먹기',
  [TURN_EVENT.SWEEP]: '싹쓸이',
  [TURN_EVENT.JA_PPUK]: '자뻑',
  [TURN_EVENT.FIRST_PPUK]: '첫뻑',
  [TURN_EVENT.CHAIN_PPUK]: '연뻑',
  [TURN_EVENT.THREE_PPUK]: '쓰리뻑',
  [TURN_EVENT.BONUS]: '보너스패',
};

export const BAK_LABEL: Record<Bak, string> = {
  piBak: '피박',
  gwangBak: '광박',
  meongTta: '멍따',
  goBak: '고박',
};

export const GOSTOP_RULES = [
  '같은 달끼리 짝을 맞춰 가져와요. 패를 낸 뒤 더미에서 한 장을 뒤집어 한 번 더 맞춰요.',
  '바닥에 같은 달이 2장 있으면 둘 중 먹을 패를 직접 골라요. 둘이 똑같은 피면 묻지 않고 한 장을 가져와요. 낸 패와 뒤집은 패에서 한 번씩, 한 차례에 두 번까지 고를 수 있어요.',
  '광은 3장 3점(비광이 끼면 2점), 4장 4점, 5장 15점이에요.',
  '열끗·띠는 5장부터, 피는 10장부터 1점이고 한 장 늘 때마다 1점씩 더해요. 쌍피는 피 2장으로 세요.',
  '고도리는 5점, 홍단·청단·초단은 각각 3점이에요.',
  '7점 이상이 되면 고 또는 스톱을 골라요. 고는 1번에 +1점, 2번에 +2점, 3번부터는 두 배씩 늘어요. 고 뒤에는 점수가 더 올라야 다시 고나 스톱을 고를 수 있고, 마지막 패에서 점수가 오르면 자동으로 스톱해요.',
  '쪽·따닥·뻑 먹기·싹쓸이(마지막 차례 제외)를 하면 상대 피 1장을 가져와요. 뻑이 나면 세 장이 바닥에 남아요.',
  '자뻑: 내가 싼 뻑을 내가 먹으면 상대 피를 2장 가져와요.',
  `첫뻑: 그 판 내 첫 차례에 뻑이 나면 ${FIRST_PPUK_POINTS}점어치를 받아요. 바로 다음 차례에 또 뻑이면 연뻑으로 ${CHAIN_PPUK_POINTS}점어치를 더 받아요. 판이 끝날 때 승패와 함께 한 번에 정산해서 판을 져도, 나가리여도 받아요. 고·박·흔들기·나가리 배수는 붙지 않아요.`,
  `쓰리뻑: 한 판에 뻑을 ${THREE_PPUK_COUNT}번 하면 그 자리에서 ${THREE_PPUK_SCORE}점으로 이겨요. 연속이 아니어도 돼요. 고·박·흔들기 배수는 붙지 않고 나가리 배수만 붙어요.`,
  '피박(상대 피 7장 이하, 쌍피는 2장), 광박(상대 광 0장), 멍따(열끗 7장 이상), 고박(고를 부른 쪽이 지면)은 각각 두 배예요.',
  `아무도 스톱하지 못하고 패가 떨어지면 나가리예요. 고를 한 뒤 점수를 더 내지 못한 채 끝나도 나가리예요. 나가리 다음 판은 점수가 ${DRAW_CARRY_MULTIPLIER}배이고, 연달아 나가리면 최대 ${MAX_CARRY}배까지 쌓여요. 승패가 나거나, 도장깨기에서 새 상대가 앉거나, 머니를 다시 채우면 1배로 돌아가요.`,
  '흔들기: 손에 같은 달 3장이 있고 바닥에 그 달이 없을 때 그 달 패를 내면 흔들지 물어봐요. 흔들면 세 장을 상대에게 보여 주고, 그 판을 이기면 점수가 2배예요. 그냥 내면 그 달은 그 판에 다시 흔들 수 없어요. 여러 달을 흔들면 2배씩 곱해요.',
  '폭탄: 손에 같은 달 3장, 바닥에 나머지 1장이 있으면 그 달 패를 낼 때 세 장을 한꺼번에 내요. 4장을 모두 먹고 상대 피 1장을 뺏어요. 흔들기처럼 이기면 2배가 붙고, 폭탄패 2장을 받아요.',
  '폭탄패: 손패 대신 내는 차례예요. 내면 손패는 그대로 두고 더미만 1장 뒤집어요. 내 차례에 아무 때나 낼 수 있고, 손패가 없으면 폭탄패만 내요.',
  `총통: 패를 받았을 때 손에 같은 달 4장이 다 있으면 총통이에요. 바로 끝내면 ${CHONGTONG_SCORE}점으로 이기고(고·박·흔들기 배수 없음), 그냥 치기를 고르면 판을 이어 가요. 그 네 장은 한꺼번에 내서 모두 먹을 수 있고, 그렇게 내고 이기면 흔들기와 폭탄을 함께 쳐서 4배예요(폭탄패 3장). 둘 다 총통이면 먼저 내는 쪽에게 먼저 물어요.`,
  '보너스패: 쌍피 2장과 쓰리피 1장이 섞여 있어요. 달이 없어서 짝을 맞추지 않고 피로만 세요. 더미에서 뒤집혀 나오면 바로 얻고 한 장을 더 뒤집어요. 손에 있으면 내 차례에 내서 바로 얻고, 더미에서 한 장을 손으로 가져온 뒤 차례를 이어 가요. 처음 바닥에 깔리면 먼저 내는 쪽이 가져가요. 보너스패를 얻을 때마다 상대 피 1장을 뺏어요.',
  '국진(9월 열끗)은 열끗으로 둘지 쌍피로 쓸지 고를 수 있어요. 내 차례와 고·스톱을 고를 때 바꿀 수 있어요. 다르게 써야만 고·스톱을 부를 수 있을 때는 차례가 끝날 때 알아서 바뀌고, 그 밖에는 골라 둔 대로 둬요. 쌍피로 써도 상대가 뺏어 가지 못해요.',
  '머니는 이 게임 안에서만 쓰는 게임머니예요. 진짜 돈이 아니고, 이 기기에만 저장되며 현금이나 상품으로 바꿀 수 없어요.',
  '판이 끝나면 이긴 점수에 양쪽 뻑 보상을 더하고 뺀 순점수 × 점당 판돈이 오가요. 뻑 보상이 더 크면 판을 이기고도 낼 수 있고, 내는 쪽이 가진 만큼까지만 받아요.',
  `하루에 한 번, 그날 처음 들어오면 출석 보너스로 ${manWon(DAILY_BONUS)}을 받아요.`,
  `도장깨기: 상대 ${STAGES.length}명과 차례로 붙어요. 상대마다 실력과 점당 판돈이 정해져 있어요.`,
  '상대 머니를 모두 따면 통과예요. 다음 판에서 다음 상대가 새 머니를 들고 앉아요.',
  `내 머니가 0이 되면 올인이에요. 바로 앞 상대가 자기 처음 머니의 ${STORY_TIP_PERCENT}%를 뽀찌로 주고, 그 상대와 다시 붙어요. 앞 상대는 처음 머니의 ${REMATCH_MONEY_PERCENT}%만 들고 앉고, 나를 막았던 상대의 머니는 그대로 남아요.`,
  `첫 상대에게 올인되면 물러날 곳이 없으니 그 자리에서 점당 판돈의 ${STORY_RELIEF_POINTS}점어치를 채워 드려요.`,
  '마지막 상대까지 꺾으면 자유 대전이에요. 상대·실력·점당 판돈을 직접 골라요.',
  `자유 대전의 점당 판돈은 ${STAKES.map((stake) => stake.toLocaleString('ko-KR')).join('·')}원 중에서 고르고, 판이 진행 중일 때는 바꿀 수 없어요.`,
  `자유 대전에서 머니가 0이 되면 다음 판을 시작할 때 내 머니는 ${manWon(RELIEF_MONEY)}, 상대 머니는 ${manWon(RIVAL_MONEY)}으로 다시 채워요.`,
] as const;

export const CUT_IN_COPY = {
  events: {
    [TURN_EVENT.JJOK]: '쪽!',
    [TURN_EVENT.PPUK]: '뻑!',
    [TURN_EVENT.SHAKE]: '흔들기!',
    [TURN_EVENT.BOMB]: '폭탄!',
    [TURN_EVENT.TTADAK]: '따닥!',
    [TURN_EVENT.COLLECT]: '뻑 먹기!',
    [TURN_EVENT.SWEEP]: '싹쓸이!',
    [TURN_EVENT.JA_PPUK]: '자뻑!',
    [TURN_EVENT.FIRST_PPUK]: '첫뻑!',
    [TURN_EVENT.CHAIN_PPUK]: '연뻑!',
    [TURN_EVENT.THREE_PPUK]: '쓰리뻑!',
    [TURN_EVENT.BONUS]: '보너스!',
  } satisfies Record<TurnEvent, string>,
  go: '고!',
  stop: '스톱!',
  chongtong: '총통!',
  mine: '나',
} as const;

export const ANNOUNCE_COPY = {
  dealt: '패를 돌렸어요.',
  played: '냄.',
  passed: '폭탄패를 내고',
  shown: '보여 줌.',
  passName: '폭탄패',
  passGained: '받음.',
  flipped: '뒤집음.',
  taken: '장 먹음.',
  placed: '바닥에 둠.',
  bonusGained: '얻음.',
  bonusDrawn: '더미에서 한 장 더 받음.',
  bonusContinues: '내 차례가 이어져요.',
  dealtBonus: '바닥에 깔린 보너스패는 선이라 내가 가져왔어요.',
  stolenByMe: '피를 뺏음',
  stolenByRival: '피를 뺏김',
  go: '고를 불렀어요.',
  stop: '스톱했어요.',
  myTurn: '내 차례예요.',
  deciding: '고 또는 스톱을 고르세요.',
  choosing: '바닥에 같은 달이 두 장 있어요. 먹을 패를 고르세요.',
  chongtongAsk: '같은 달 네 장이 들어와 총통이에요. 총통으로 끝낼지, 그냥 칠지 고르세요.',
  chongtongPlay: '그냥 치기로 했어요.',
  gukjin: '국진을',
  gukjinTo: {
    pi: '쌍피로 썼어요.',
    yeol: '열끗으로 썼어요.',
  } satisfies Record<GukjinShift, string>,
} as const;

export const CHOICE_COPY = {
  prompt: '어느 패를 먹을까요?',
  pick: '먹기',
  source: {
    [CHOICE_SOURCE.PLAYED]: '낸 패',
    [CHOICE_SOURCE.FLIPPED]: '뒤집은 패',
  } satisfies Record<ChoiceSource, string>,
  ssangPi: '쌍피',
} as const;

export const BOARD_COPY = {
  score: '점수',
  goBonus: '고 횟수와 지금 스톱하면 받는 점수',
  risks: '박 위험',
  mineLabel: '내 점수와 먹은 패',
} as const;

export const RISK_LABEL: Record<BakRisk, string> = {
  piBak: '피박 위험',
  gwangBak: '광박 위험',
};

export const MENU_COPY = {
  open: '게임 메뉴',
  title: '게임 메뉴',
} as const;

export const SETTINGS_COPY = {
  sound: '효과음',
  soundOn: '효과음 켜짐',
  soundOff: '효과음 꺼짐',
  speed: '진행 속도',
  speedNormal: '보통',
  speedFast: '빠름',
} as const;

export const LEVEL_COPY = {
  title: '상대 실력',
} as const;

export const LEVEL_LABEL: Record<Level, string> = {
  [LEVEL.EASY]: '쉬움',
  [LEVEL.NORMAL]: '보통',
  [LEVEL.HARD]: '어려움',
  [LEVEL.EXPERT]: '최고',
};

export const LEVEL_HINT: Record<Exclude<Level, typeof LEVEL.NORMAL>, string> = {
  [LEVEL.EASY]: '가끔 엉뚱한 패를 내고, 고를 잘 안 불러요.',
  [LEVEL.HARD]: '내 족보를 끊고, 위험한 패는 안 버려요.',
  [LEVEL.EXPERT]: '남은 판을 미리 돌려 보고 고·스톱을 정해요.',
};

export const LEVEL_NOTICE: Record<Level, string> = {
  [LEVEL.EASY]: '상대 실력을 쉬움으로 바꿨어요.',
  [LEVEL.NORMAL]: '상대 실력을 보통으로 바꿨어요.',
  [LEVEL.HARD]: '상대 실력을 어려움으로 바꿨어요.',
  [LEVEL.EXPERT]: '상대 실력을 최고로 바꿨어요.',
};

export const STAKE_COPY = {
  title: '점당 판돈',
  man: '만',
  cheon: '천',
  locked: '판이 끝나면 바꿀 수 있어요',
  allIn: '내 머니가 적어서 가진 만큼만 걸려요',
  example: (points: number, amount: string): string => `${points}점이면 ${amount}이 오가요`,
  notice: (amount: string): string => `점당 판돈을 ${amount}으로 바꿨어요.`,
} as const;

export const RECORD_COPY = {
  title: '내 전적',
  played: '판',
  wins: '승',
  losses: '패',
  draws: '나가리',
  streak: '연승',
  bestPoints: '최고 점수',
} as const;

export const DEAL_COPY = {
  title: '한 판 붙어 볼까요?',
} as const;

export const JOKBO_LABEL: Record<JokboKey, string> = {
  gwang: '광',
  godori: '고도리',
  hong: '홍단',
  cheong: '청단',
  cho: '초단',
  yeol: '열끗',
  tti: '띠',
  pi: '피',
};

export const SCORE_LINE_LABEL: Record<ScorePart, string> = {
  gwang: '광',
  yeol: '열끗',
  tti: '띠',
  pi: '피',
  godori: '고도리',
  dan: '단',
};

export const RESULT_COPY = {
  ledgerScore: '점수',
  ledgerMultiplier: '배수',
  ledgerSettle: '정산',
  recordJoin: '·',
  plus: '+',
  times: '×',
  danJoin: '·',
  me: '내',
  meSubject: '내가',
  pi: '피',
  gwang: '광',
  yeol: '열끗',
  cardUnit: '장',
  goBakTail: '고 하고 짐',
  bakTimes: '×2',
  pointsUnit: '점',
} as const;

export const RESULT_CAPTION: Record<Outcome, string> = {
  win: '이번 판은 내 거예요',
  lose: '다음 판에서 갚아 줘요',
  draw: '점수 없이 다음 판으로 넘어가요',
};

export const SHEET_COPY = {
  openCaptured: '먹은 패 크게 보기',
  peek: '먹은 패 보기',
  title: '먹은 패',
  mine: '나',
  empty: '아직 없어요',
  jokbo: '족보 진행',
  close: '닫기',
} as const;

export const HAND_COPY = {
  ready: '내 차례',
  passAction: '폭탄패 내기',
  passLeft: '남음',
  passMark: '폭탄패',
} as const;

export const SHAKE_COPY = {
  label: '흔들기',
  times: '×',
  monthUnit: '월',
  monthJoin: '·',
  shook: '흔듦',
} as const;

export const GO_CHIP_COPY = {
  stopPrefix: '스톱하면',
  separator: '·',
} as const;

export const MONEY_COPY = {
  unit: '원',
  plus: '+',
  minus: '−',
  times: '×',
  equals: '=',
  stakePrefix: '점당',
  purse: '머니',
  myPurse: '내 머니',
  me: '나',
  settleTitle: '머니 정산',
  noChange: '머니 변동 없음',
  cappedLoss: '내가 가진 만큼만 냈어요',
  stopCappedLoss: '내가 가진 만큼',
  bestMoney: '최고 보유',
  biggestWin: '한 판 최대',
  allInStamp: '올인 승!',
  brokeStamp: '빈털터리',
  brokeTitle: '빈털터리가 됐어요',
  brokeNote: `다음 판에 ${manWon(RELIEF_MONEY)}을 다시 채워 드려요.`,
  gained: '원을 받았어요.',
  lost: '원을 잃었어요.',
  balance: '내 머니',
} as const;

export const RIVAL_COPY = {
  turn: '차례',
  purse: '머니',
  captured: '먹은 패',
  finalPoints: '최종 점수',
  passes: '폭탄패',
  cappedGain: '가진 만큼만 받았어요',
  stopCapped: '가진 만큼',
  allInLine: '모두 땄어요',
  refill: `다음 판에 ${manWon(RIVAL_MONEY)}을 다시 채워요.`,
  possessive: '의',
  normalHint: '평소 실력이에요.',
  clear: '털었어요!',
  rematch: '다시 붙어요.',
  versus: '붙어요',
  moodJoin: ', ',
} as const;

export const STORY_COPY = {
  title: '도장깨기',
  stageJoin: '/',
  markOf: '명 중',
  markNth: '번째 상대',
  firstPrefix: '첫 상대는',
  nextPrefix: '다음 상대는',
  stakePrefix: '점당',
  clearBadge: '통과!',
  allCleared: `${STAGES.length}명을 모두 꺾었어요. 이제 자유 대전이에요.`,
  reliefPrefix: '다음 판에',
  reliefTail: '채워 드려요.',
  tipFrom: '에게 뽀찌',
  fallTail: '받고 한 단계 물러나요. 막힌 상대의 머니는 그대로 남아요.',
  nextRival: '다음 상대',
  freePlay: '자유 대전',
  level: '실력',
  money: '남은 머니',
  finishTitle: '모두 꺾었어요!',
  finishNote: '상대·실력·점당 판돈을 직접 골라요.',
} as const;

export const COMPANION_COPY = {
  label: '내 편: ',
  join: ', ',
} as const;

export const SCENE_COPY = {
  me: '나',
  spokenJoin: ': ',
  skip: '건너뛰기',
  next: '다음',
  toTable: '판으로',
  toFree: '자유 대전으로',
  close: '닫기',
  replay: '이야기 다시 보기',
  replayShort: '다시 보기',
  choiceLabel: '어떻게 할까?',
} as const;

export const RIVAL_PICK_COPY = {
  title: '상대',
} as const;

export const RUNG_LABEL: Record<RungState, string> = {
  passed: '통과',
  current: '지금 상대',
  locked: '아직 안 만남',
};

export const MONEY_HEADLINE: Record<MoneyFlow, string> = {
  gain: '받은 돈',
  loss: '잃은 돈',
  even: '',
};

export const STOP_MONEY_LABEL: Record<MoneyFlow, string> = {
  gain: '스톱하면 받는 돈',
  loss: '스톱하면 내는 돈',
  even: '스톱하면 머니 변동 없음',
};

export const PPUK_COPY = {
  carry: '나가리',
  times: '×',
  carryNow: '이번 판은 나가리로 점수가',
  carryNext: '다음 판은 점수가',
  carryTail: '배예요.',
  bonusRow: '뻑 보상',
  bonusUnit: '점어치',
  stackOwner: '싼 뻑',
  winPaid: '판은 이겼지만 뻑 보상으로',
  loseGained: '판은 졌지만 뻑 보상으로',
  paidTail: '점어치를 냈어요',
  gainedTail: '점어치를 받았어요',
  evened: '점수와 뻑 보상이 맞비겨 머니는 그대로예요',
  drawSettled: '나가리지만 뻑 보상은 정산했어요',
} as const;

export const SPECIAL_LABEL: Record<WinKind, string> = {
  [WIN_KIND.THREE_PPUK]: '쓰리뻑',
  [WIN_KIND.CHONGTONG]: '총통',
};

export const SPECIAL_CAPTION: Record<WinKind, Record<Exclude<Outcome, 'draw'>, string>> = {
  [WIN_KIND.THREE_PPUK]: {
    win: '쓰리뻑으로 그 자리에서 이겼어요',
    lose: '상대 쓰리뻑으로 그 자리에서 끝났어요',
  },
  [WIN_KIND.CHONGTONG]: {
    win: '총통으로 패를 받자마자 이겼어요',
    lose: '상대가 총통으로 패를 받자마자 끝냈어요',
  },
};

export const SHAKE_ASK_COPY = {
  title: '흔들까요?',
  cards: '보여 줄 패',
  note: '세 장을 상대에게 보여 주고, 이 판을 이기면 점수가 2배예요.',
  shake: '흔들기',
  plain: '그냥 내기',
  plainNote: '그냥 내면 이 달은 이번 판에 다시 흔들 수 없어요.',
  cancel: '다른 패 고르기',
  hint: '흔들 수 있음',
} as const;

export const CHONGTONG_COPY = {
  title: '총통이에요!',
  cards: '같은 달 네 장',
  monthTail: '월 네 장이 다 들어왔어요',
  claim: '총통으로 끝내기',
  play: '그냥 치기',
  playNote: '네 장을 한꺼번에 내서 이기면 4배',
  timesUnit: '배',
} as const;

export const FORFEIT_COPY = {
  title: '이번 판을 접을까요?',
  note: '지금 새 판을 시작하면 이번 판은 진 것으로 정산돼요.',
  lossPrefix: '잃는 머니',
  confirm: '접고 새 판',
  keep: '계속 치기',
} as const;

export const GUKJIN_COPY = {
  label: '국진',
  decideLabel: '국진(9월 열끗)',
  yeol: '열끗',
  pi: '쌍피',
  switchLabel: '국진을 쌍피로 쓰기',
  now: '지금',
  switched: '바꾸면',
  waiting: '내 차례에 바꿀 수 있어요',
  block: {
    winScore: `바꾸면 ${WIN_SCORE}점이 안 돼서 못 바꿔요`,
    goScore: '바꾸면 고 했을 때보다 점수가 낮아져서 못 바꿔요',
  } satisfies Record<GukjinBlock, string>,
  rivalPi: '국진 쌍피',
} as const;

export const EVENT_NOTE: Partial<Record<TurnEvent, string>> = {
  [TURN_EVENT.FIRST_PPUK]: `${FIRST_PPUK_POINTS}점어치는 판이 끝나면 정산해요.`,
  [TURN_EVENT.CHAIN_PPUK]: `${CHAIN_PPUK_POINTS}점어치를 더 정산해요.`,
  [TURN_EVENT.THREE_PPUK]: `뻑 ${THREE_PPUK_COUNT}번으로 바로 이겨요.`,
};

export const BONUS_COPY = {
  title: '출석 보너스',
  note: '오늘 처음 오셨네요',
  close: '알림 닫기',
  announce: '출석 보너스로',
  received: '을 받았어요.',
} as const;

export const HAND_STATE_HINT: Partial<Record<HandCardState, string>> = {
  match: GOSTOP_COPY.matchHint,
  bonus: GOSTOP_COPY.bonusHint,
};

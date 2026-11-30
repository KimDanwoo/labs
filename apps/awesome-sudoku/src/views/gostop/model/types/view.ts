export type GameStatus = 'ready' | 'myTurn' | 'rivalTurn' | 'choosing' | 'deciding' | 'chongtong' | 'over';

export type Outcome = 'win' | 'lose' | 'draw';

export type MoneyFlow = 'gain' | 'loss' | 'even';

export type CardMark =
  'gwang' | 'rainGwang' | 'godori' | 'yeol' | 'hong' | 'cheong' | 'cho' | 'plain' | 'ssangPi' | 'pi';

export type MarkCorner = 'topLeft' | 'bottomLeft';

export interface PeekChip {
  text: string;
  tone: string;
}

export type HandCardState = 'bonus' | 'match' | 'open' | 'waiting';

export type BakRisk = 'piBak' | 'gwangBak';

export type JokboKey = 'gwang' | 'godori' | 'hong' | 'cheong' | 'cho' | 'yeol' | 'tti' | 'pi';

export type ScorePart = 'gwang' | 'yeol' | 'tti' | 'pi' | 'godori' | 'dan';

export type GukjinBlock = 'winScore' | 'goScore';

export type GukjinShift = 'pi' | 'yeol';

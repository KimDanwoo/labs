import { TIME, WEATHER, type TimeOfDay, type Weather } from '@views/walk/config/walk';
import { SCHOOL_REGION, SCHOOLMATE_ID, type SchoolmateId, type SchoolRegion } from '@views/walk/model/schoolmateRoster';

const GREETINGS = {
  [SCHOOLMATE_ID.boy]: {
    [SCHOOL_REGION.yard]: '너도 왔네! 아까부터 참새들이 운동장을 자기 집처럼 돌아다녀.',
    [SCHOOL_REGION.hallway]: '운동화에 모래가 아직 들어 있나 봐. 걸을 때마다 사각사각 소리가 나.',
    [SCHOOL_REGION.classroom]: '칠판에 그린 강 기억나? 오늘은 다리도 그려 넣자.',
  },
  [SCHOOLMATE_ID.girl]: {
    [SCHOOL_REGION.yard]: '이쪽으로 와 봐. 나무 밑은 바람이 조금 시원해.',
    [SCHOOL_REGION.hallway]: '문 닫아 두면 복도 끝에서 들리는 매미 소리가 더 작아져.',
    [SCHOOL_REGION.classroom]: '아까 창문으로 잠자리가 지나갔어. 칠판에 그려 두려고.',
  },
} satisfies Record<SchoolmateId, Record<SchoolRegion, string>>;

const RAIN_GREETINGS = {
  [SCHOOLMATE_ID.boy]: '운동장에 웅덩이가 생기고 있어. 비 그치면 제일 큰 거 찾아보자.',
  [SCHOOLMATE_ID.girl]: '처마 끝에서 떨어지는 빗방울 소리 들려? 한동안 여기 있고 싶어.',
} satisfies Record<SchoolmateId, string>;

const EVENING_GREETINGS = {
  [SCHOOLMATE_ID.boy]: '내 그림자가 골대까지 닿을 것 같아. 엄청 길어졌지?',
  [SCHOOLMATE_ID.girl]: '아까까진 매미가 울더니, 이제 풀벌레가 더 잘 들려.',
} satisfies Record<SchoolmateId, string>;

export function schoolmateGreeting({
  id,
  region,
  time,
  weather,
}: {
  id: SchoolmateId;
  region: SchoolRegion;
  time: TimeOfDay;
  weather: Weather;
}): string {
  if (weather === WEATHER.rain) return RAIN_GREETINGS[id];
  if (time === TIME.evening) return EVENING_GREETINGS[id];
  return GREETINGS[id][region];
}

export const SCHOOL_REST_HEADING = Math.PI;

export const SCHOOL_REST = {
  [SCHOOLMATE_ID.boy]: {
    title: '하루와 운동장에서',
    action: '같이 참새 보기',
    day: '가만히 있으면 참새들이 가까이 와. 저기, 모래 위에 작은 발자국 보이지?',
    evening: '아까 참새들이 있던 자리에 그림자가 길게 누웠어.',
  },
  [SCHOOLMATE_ID.girl]: {
    title: '소라와 나무 그늘에서',
    action: '같이 그늘에서 쉬기',
    day: '고개를 들면 잎 사이로 햇빛이 반짝여. 조금만 더 같이 보고 가자.',
    evening: '운동장 끝부터 그늘이 길어져. 우리도 천천히 돌아가자.',
  },
} satisfies Record<SchoolmateId, { title: string; action: string; day: string; evening: string }>;

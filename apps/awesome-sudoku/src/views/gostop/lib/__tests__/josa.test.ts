import { JOSA } from '@views/gostop/config/josa';
import { finalSoundOf, hasFinalConsonant, withJosa } from '@views/gostop/lib/josa';
import { describe, expect, it } from 'vitest';

describe('받침 판별', () => {
  it('한글은 마지막 글자의 받침을 본다', () => {
    expect(finalSoundOf('병아리 인턴')).toBe('other');
    expect(finalSoundOf('너구리 기획자')).toBe('none');
    expect(finalSoundOf('서울')).toBe('rieul');
    expect(hasFinalConsonant('호 사장')).toBe(true);
    expect(hasFinalConsonant('AI 개발자')).toBe(false);
  });

  it('영문은 읽는 소리로 받침을 정한다', () => {
    expect(finalSoundOf('여우 QA')).toBe('none');
    expect(finalSoundOf('곰 CTO')).toBe('none');
    expect(finalSoundOf('URL')).toBe('rieul');
    expect(finalSoundOf('APM')).toBe('other');
    expect(finalSoundOf('ios')).toBe('none');
  });

  it('숫자는 읽는 소리로, 빈 문자열은 받침 없음으로 본다', () => {
    expect(finalSoundOf('3')).toBe('other');
    expect(finalSoundOf('7')).toBe('rieul');
    expect(finalSoundOf('2')).toBe('none');
    expect(finalSoundOf('')).toBe('none');
  });
});

describe('조사 붙이기', () => {
  const NAMES = ['병아리 인턴', '너구리 기획자', '여우 QA', '곰 CTO', '호 사장', 'AI 개발자'];

  it('이/가', () => {
    expect(NAMES.map((name) => withJosa(name, JOSA.SUBJECT))).toEqual([
      '병아리 인턴이',
      '너구리 기획자가',
      '여우 QA가',
      '곰 CTO가',
      '호 사장이',
      'AI 개발자가',
    ]);
  });

  it('은/는, 을/를, 과/와', () => {
    expect(withJosa('호 사장', JOSA.TOPIC)).toBe('호 사장은');
    expect(withJosa('여우 QA', JOSA.TOPIC)).toBe('여우 QA는');
    expect(withJosa('병아리 인턴', JOSA.OBJECT)).toBe('병아리 인턴을');
    expect(withJosa('곰 CTO', JOSA.OBJECT)).toBe('곰 CTO를');
    expect(withJosa('호 사장', JOSA.WITH)).toBe('호 사장과');
    expect(withJosa('AI 개발자', JOSA.WITH)).toBe('AI 개발자와');
  });

  it('으로/로는 ㄹ 받침 뒤에 로를 쓴다', () => {
    expect(withJosa('1,000원', JOSA.DIRECTION)).toBe('1,000원으로');
    expect(withJosa('너구리 기획자', JOSA.DIRECTION)).toBe('너구리 기획자로');
    expect(withJosa('서울', JOSA.DIRECTION)).toBe('서울로');
    expect(withJosa('URL', JOSA.DIRECTION)).toBe('URL로');
    expect(withJosa('APM', JOSA.DIRECTION)).toBe('APM으로');
  });

  it('이에요/예요', () => {
    expect(withJosa('너구리 기획자', JOSA.COPULA)).toBe('너구리 기획자예요');
    expect(withJosa('병아리 인턴', JOSA.COPULA)).toBe('병아리 인턴이에요');
    expect(withJosa('여우 QA', JOSA.COPULA)).toBe('여우 QA예요');
    expect(withJosa('호 사장 차례', JOSA.COPULA)).toBe('호 사장 차례예요');
  });
});

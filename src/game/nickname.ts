import { nicknameSchema, normalizeDisplayNickname, toCanonicalNicknameKey } from '../model/records';
import type { PartyState } from '../model/partyState';

export type NormalizedNickname = {
  displayNickname: string;
  normalizedNickname: string;
};

export function normalizeAndKeyNickname(
  value: string,
  scores?: PartyState['scores'],
): NormalizedNickname {
  const displayNickname = nicknameSchema.parse(value);
  const normalizedNickname = toCanonicalNicknameKey(displayNickname);
  return {
    displayNickname: scores?.[normalizedNickname]?.displayNickname ?? displayNickname,
    normalizedNickname,
  };
}

export function withNicknamePoints(
  scores: PartyState['scores'],
  nickname: string,
  awardedPoints: number,
): PartyState['scores'] {
  if (!Number.isSafeInteger(awardedPoints) || awardedPoints < 0) {
    throw new RangeError('Awarded points must be a nonnegative safe integer');
  }

  const { displayNickname, normalizedNickname } = normalizeAndKeyNickname(nickname, scores);
  const current = scores[normalizedNickname];
  const points = (current?.points ?? 0) + awardedPoints;
  if (!Number.isSafeInteger(points)) {
    throw new RangeError('Score must remain a safe integer');
  }

  return {
    ...scores,
    [normalizedNickname]: {
      displayNickname: current?.displayNickname ?? normalizeDisplayNickname(displayNickname),
      points,
    },
  };
}

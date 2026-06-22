import { User, MatchResult } from '../types';

export function calculateLanguageComplementarity(userA: User, userB: User): boolean {
  return (
    userA.learningLanguage.toLowerCase() === userB.nativeLanguage.toLowerCase() &&
    userB.learningLanguage.toLowerCase() === userA.nativeLanguage.toLowerCase()
  );
}

export function hasPartialLanguageMatch(userA: User, userB: User): boolean {
  return (
    userA.learningLanguage.toLowerCase() === userB.nativeLanguage.toLowerCase() ||
    userB.learningLanguage.toLowerCase() === userA.nativeLanguage.toLowerCase()
  );
}

export function calculateTimezoneOverlap(userA: User, userB: User): number {
  const [aStart, aEnd] = userA.activeHours;
  const [bStart, bEnd] = userB.activeHours;

  const aHours: number[] = [];
  for (let h = aStart; h <= (aEnd < aStart ? aEnd + 24 : aEnd); h++) {
    aHours.push(h % 24);
  }

  const bHours: number[] = [];
  for (let h = bStart; h <= (bEnd < bStart ? bEnd + 24 : bEnd); h++) {
    bHours.push(h % 24);
  }

  const overlap = aHours.filter((h) => bHours.includes(h));
  return overlap.length;
}

export function calculateGoalSimilarity(userA: User, userB: User): number {
  if (userA.learningGoal === userB.learningGoal) return 1.0;

  const relatedGoals: Record<string, string[]> = {
    daily: ['hobby', 'travel'],
    travel: ['daily', 'hobby'],
    exam: ['academic'],
    academic: ['exam'],
    business: ['daily'],
    hobby: ['daily', 'travel'],
  };

  if (relatedGoals[userA.learningGoal]?.includes(userB.learningGoal)) return 0.6;
  return 0.3;
}

export function calculateInterestSimilarity(userA: User, userB: User): number {
  const a = new Set(userA.interests);
  const b = new Set(userB.interests);

  if (a.size === 0 && b.size === 0) return 0.5;

  const intersection = new Set([...a].filter((x) => b.has(x)));
  const union = new Set([...a, ...b]);

  return union.size === 0 ? 0 : intersection.size / union.size;
}

export function calculateMatchScore(userA: User, userB: User): number {
  const isComplementary = calculateLanguageComplementarity(userA, userB);
  const hasPartial = hasPartialLanguageMatch(userA, userB);

  const languageScore = isComplementary ? 100 : hasPartial ? 50 : 0;
  const overlap = calculateTimezoneOverlap(userA, userB);
  const timezoneScore = Math.min(overlap / 4, 1) * 100;
  const goalScore = calculateGoalSimilarity(userA, userB) * 100;
  const interestScore = calculateInterestSimilarity(userA, userB) * 100;

  const total = languageScore * 0.4 + timezoneScore * 0.3 + goalScore * 0.2 + interestScore * 0.1;
  return Math.round(total);
}

export function findMatches(currentUser: User, allUsers: User[]): MatchResult[] {
  return allUsers
    .filter((u) => u.id !== currentUser.id)
    .map((user) => ({
      user,
      matchScore: calculateMatchScore(currentUser, user),
      languageComplementarity: calculateLanguageComplementarity(currentUser, user),
      timezoneOverlap: calculateTimezoneOverlap(currentUser, user),
      goalSimilarity: calculateGoalSimilarity(currentUser, user),
      interestSimilarity: calculateInterestSimilarity(currentUser, user),
    }))
    .filter((r) => r.matchScore >= 30)
    .sort((a, b) => b.matchScore - a.matchScore);
}

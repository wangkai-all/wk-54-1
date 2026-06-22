import { SENSITIVE_WORDS, FrozenChat, Report } from '../types';
import { generateId, todayStr, addDays } from './storage';

export function containsSensitiveWords(text: string): { hasSensitive: boolean; words: string[] } {
  const lowerText = text.toLowerCase();
  const foundWords: string[] = [];

  for (const word of SENSITIVE_WORDS) {
    if (lowerText.includes(word.toLowerCase())) {
      foundWords.push(word);
    }
  }

  return {
    hasSensitive: foundWords.length > 0,
    words: foundWords,
  };
}

export function createFrozenChat(
  userAId: string,
  userBId: string,
  reason: string,
  durationHours = 24,
  reportId?: string
): FrozenChat {
  const frozenUntil = new Date();
  frozenUntil.setHours(frozenUntil.getHours() + durationHours);

  return {
    id: generateId('frozen'),
    userAId,
    userBId,
    frozenUntil: frozenUntil.toISOString(),
    reason,
    reportId,
  };
}

export function isChatFrozen(
  frozenChats: FrozenChat[],
  userId: string,
  partnerId: string
): FrozenChat | null {
  const now = new Date();
  return (
    frozenChats.find(
      (fc) =>
        ((fc.userAId === userId && fc.userBId === partnerId) ||
          (fc.userAId === partnerId && fc.userBId === userId)) &&
        new Date(fc.frozenUntil) > now
    ) || null
  );
}

export function getRemainingFreezeTime(frozenChat: FrozenChat): number {
  const now = new Date().getTime();
  const until = new Date(frozenChat.frozenUntil).getTime();
  return Math.max(0, Math.ceil((until - now) / (1000 * 60 * 60)));
}

export function isUserBlocked(
  blocks: { userId: string; blockedUserId: string }[],
  currentUserId: string,
  targetUserId: string
): boolean {
  return blocks.some(
    (b) =>
      (b.userId === currentUserId && b.blockedUserId === targetUserId) ||
      (b.userId === targetUserId && b.blockedUserId === currentUserId)
  );
}

export function shouldAutoFreeze(report: Report, chatHistory: string[]): boolean {
  const threshold = 2;
  let sensitiveCount = 0;

  for (const msg of chatHistory) {
    const { hasSensitive } = containsSensitiveWords(msg);
    if (hasSensitive) sensitiveCount++;
  }

  const directTypes: Report['type'][] = ['harassment', 'fraud'];
  if (directTypes.includes(report.type)) return true;

  return sensitiveCount >= threshold;
}

export function getFreezeStatusText(status: Report['status']): string {
  const map: Record<Report['status'], string> = {
    pending: '待审核',
    reviewing: '审核中',
    frozen: '已冻结',
    resolved: '已处理',
    rejected: '已驳回',
  };
  return map[status];
}

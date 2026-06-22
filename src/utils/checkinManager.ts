import { Checkin, StreakInfo } from '../types';
import { addDays, todayStr } from './storage';

export function calculateStreak(checkins: Checkin[], userId: string): StreakInfo {
  const userCheckins = checkins
    .filter((c) => c.userId === userId && c.minutes > 0)
    .map((c) => c.date)
    .sort();

  const dateSet = new Set(userCheckins);

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  const today = todayStr();
  let checkDate = today;

  for (let i = 0; i < 365; i++) {
    if (dateSet.has(checkDate)) {
      currentStreak++;
    } else if (i === 0) {
      checkDate = addDays(checkDate, -1);
      continue;
    } else {
      break;
    }
    checkDate = addDays(checkDate, -1);
  }

  const sortedDates = [...dateSet].sort();
  for (let i = 0; i < sortedDates.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const prev = new Date(sortedDates[i - 1]);
      const curr = new Date(sortedDates[i]);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);
  }

  const totalMinutes = checkins
    .filter((c) => c.userId === userId)
    .reduce((sum, c) => sum + c.minutes, 0);

  const weeklyMinutes: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(today, -i);
    const dayCheckins = checkins.filter((c) => c.userId === userId && c.date === date);
    weeklyMinutes.push(dayCheckins.reduce((sum, c) => sum + c.minutes, 0));
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    totalDays: dateSet.size,
    totalMinutes,
    weeklyMinutes,
  };
}

export function getAchievements(streak: number): { name: string; icon: string; unlocked: boolean }[] {
  return [
    { name: '初次打卡', icon: '🌱', unlocked: streak >= 1 },
    { name: '连续7天', icon: '🔥', unlocked: streak >= 7 },
    { name: '坚持半月', icon: '⭐', unlocked: streak >= 15 },
    { name: '月度达人', icon: '🏆', unlocked: streak >= 30 },
    { name: '百日之星', icon: '👑', unlocked: streak >= 100 },
    { name: '年度传奇', icon: '💎', unlocked: streak >= 365 },
  ];
}

export function generateHeatmapData(checkins: Checkin[], userId: string, weeks = 12): { date: string; minutes: number }[] {
  const data: { date: string; minutes: number }[] = [];
  const days = weeks * 7;

  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(todayStr(), -i);
    const dayCheckins = checkins.filter((c) => c.userId === userId && c.date === date);
    data.push({
      date,
      minutes: dayCheckins.reduce((sum, c) => sum + c.minutes, 0),
    });
  }

  return data;
}

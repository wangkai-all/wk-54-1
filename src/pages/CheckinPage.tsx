import { useState, useMemo } from 'react';
import {
  Flame,
  Clock,
  Trophy,
  TrendingUp,
  Plus,
  Minus,
  Target,
  Award,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { useAppStore } from '../store';
import { calculateStreak, getAchievements, generateHeatmapData } from '../utils/checkinManager';
import { todayStr } from '../utils/storage';

const ACTIVITIES = [
  '口语会话练习', '单词背诵', '听力训练', '语法练习',
  '阅读文章', '写作练习', '观看视频', '其他学习活动',
];

export function CheckinPage() {
  const currentUser = useAppStore((s) => s.currentUser);
  const checkins = useAppStore((s) => s.checkins);
  const addCheckin = useAppStore((s) => s.addCheckin);

  const [minutes, setMinutes] = useState(30);
  const [activity, setActivity] = useState(ACTIVITIES[0]);
  const [toast, setToast] = useState<string | null>(null);

  const streak = useMemo(() => calculateStreak(checkins, currentUser.id), [checkins, currentUser.id]);
  const achievements = getAchievements(streak.currentStreak);
  const heatmap = generateHeatmapData(checkins, currentUser.id, 12);

  const weekDays = ['一', '二', '三', '四', '五', '六', '日'];
  const maxWeekly = Math.max(...streak.weeklyMinutes, 1);
  const avgDaily = Math.round(streak.totalMinutes / Math.max(streak.totalDays, 1));

  const handleCheckin = () => {
    if (minutes <= 0) return;
    addCheckin(minutes, activity);
    setToast(`打卡成功！已记录 ${minutes} 分钟 ${activity}`);
    setTimeout(() => setToast(null), 3000);
  };

  const getHeatmapColor = (min: number) => {
    if (min === 0) return 'bg-cream-100';
    if (min < 20) return 'bg-mint-200';
    if (min < 40) return 'bg-mint-300';
    if (min < 60) return 'bg-mint-400';
    return 'bg-mint-500';
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 bg-gradient-to-r from-mint-400 to-mint-500 text-white px-5 py-3 rounded-xl shadow-card z-50 animate-slide-up flex items-center gap-2">
          <Award className="w-5 h-5" />
          {toast}
        </div>
      )}

      <div>
        <h1 className="font-display text-3xl font-bold text-navy-600">学习打卡</h1>
        <p className="text-navy-400 mt-1">坚持每日学习，见证自己的成长</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2 bg-gradient-to-br from-navy-500 via-navy-600 to-navy-700 text-white relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-coral-500/20 rounded-full blur-3xl" />
          <div className="absolute -left-4 -top-4 w-32 h-32 bg-mint-400/20 rounded-full blur-2xl" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center">
                <Flame className="w-8 h-8 text-coral-400 animate-flame" />
              </div>
              <div>
                <p className="text-white/60 text-sm">当前连续打卡</p>
                <p className="font-display text-4xl font-bold">
                  {streak.currentStreak} <span className="text-2xl">天</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-3 rounded-xl bg-white/10 backdrop-blur">
                <div className="flex items-center gap-1.5 text-white/60 text-xs mb-1">
                  <Trophy className="w-3.5 h-3.5" />
                  最长连续
                </div>
                <p className="font-bold text-2xl">{streak.longestStreak}</p>
              </div>
              <div className="p-3 rounded-xl bg-white/10 backdrop-blur">
                <div className="flex items-center gap-1.5 text-white/60 text-xs mb-1">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  累计天数
                </div>
                <p className="font-bold text-2xl">{streak.totalDays}</p>
              </div>
              <div className="p-3 rounded-xl bg-white/10 backdrop-blur">
                <div className="flex items-center gap-1.5 text-white/60 text-xs mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  总学习时长
                </div>
                <p className="font-bold text-2xl">{Math.round(streak.totalMinutes / 60)}h</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/10 backdrop-blur">
              <p className="text-white/80 text-sm mb-3">今日学习</p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setMinutes(Math.max(5, minutes - 5))}
                    className="w-9 h-9 rounded-lg bg-white/20 hover:bg-white/30 transition-colors flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="w-20 text-center">
                    <span className="font-bold text-3xl">{minutes}</span>
                    <span className="text-white/60 text-sm ml-1">分钟</span>
                  </div>
                  <button
                    onClick={() => setMinutes(Math.min(180, minutes + 5))}
                    className="w-9 h-9 rounded-lg bg-white/20 hover:bg-white/30 transition-colors flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="h-10 flex-1 rounded-lg bg-white/10 overflow-hidden flex">
                  {[15, 30, 45, 60, 90, 120].map((m) => (
                    <button
                      key={m}
                      onClick={() => setMinutes(m)}
                      className={`flex-1 text-xs font-semibold transition-all ${
                        minutes === m ? 'bg-white/30 text-white' : 'text-white/50 hover:text-white/80'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <select
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                className="w-full mt-3 px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-white/40"
              >
                {ACTIVITIES.map((a) => (
                  <option key={a} value={a} className="text-navy-700">
                    {a}
                  </option>
                ))}
              </select>

              <button
                onClick={handleCheckin}
                className="w-full mt-3 py-3 rounded-xl bg-gradient-to-r from-coral-400 to-coral-500 text-white font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                <Flame className="w-5 h-5" />
                立即打卡
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="font-display text-lg font-bold text-navy-600 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-mint-500" />
              本周学习
            </h3>
            <div className="h-40 flex items-end gap-2">
              {streak.weeklyMinutes.map((m, i) => {
                const height = Math.max((m / maxWeekly) * 100, m > 0 ? 10 : 0);
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full flex flex-col justify-end h-32">
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-navy-500 to-coral-400 transition-all duration-500"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="text-xs text-navy-400 font-medium">{weekDays[i]}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 pt-3 border-t border-cream-200 flex justify-between text-sm">
              <span className="text-navy-400">日均</span>
              <span className="font-bold text-navy-600">{avgDaily} 分钟</span>
            </div>
          </div>

          <div className="card">
            <h3 className="font-display text-lg font-bold text-navy-600 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-coral-500" />
              成就徽章
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {achievements.map((a, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl text-center transition-all ${
                    a.unlocked
                      ? 'bg-gradient-to-br from-coral-50 to-mint-50 border border-coral-100 animate-float'
                      : 'bg-cream-50 opacity-50'
                  }`}
                >
                  <div className="text-2xl mb-1" style={{ animationDelay: `${i * 100}ms` }}>
                    {a.icon}
                  </div>
                  <p className={`text-xs font-semibold ${a.unlocked ? 'text-navy-600' : 'text-navy-300'}`}>
                    {a.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-display text-lg font-bold text-navy-600 mb-4 flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-navy-500" />
          学习热力图
        </h3>
        <div className="flex gap-1 overflow-x-auto pb-2">
          {Array.from({ length: 12 }).map((_, weekIdx) => (
            <div key={weekIdx} className="flex flex-col gap-1">
              {Array.from({ length: 7 }).map((_, dayIdx) => {
                const dataIdx = weekIdx * 7 + dayIdx;
                const data = heatmap[dataIdx];
                return (
                  <div
                    key={dayIdx}
                    className={`w-4 h-4 rounded ${data ? getHeatmapColor(data.minutes) : 'bg-cream-100'}`}
                    title={data ? `${data.date}: ${data.minutes} 分钟` : ''}
                  />
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-end gap-2 mt-3 text-xs text-navy-400">
          <span>少</span>
          <div className="w-4 h-4 rounded bg-cream-100" />
          <div className="w-4 h-4 rounded bg-mint-200" />
          <div className="w-4 h-4 rounded bg-mint-300" />
          <div className="w-4 h-4 rounded bg-mint-400" />
          <div className="w-4 h-4 rounded bg-mint-500" />
          <span>多</span>
        </div>
      </div>
    </div>
  );
}

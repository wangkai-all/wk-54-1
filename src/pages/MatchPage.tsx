import { useMemo, useState } from 'react';
import {
  Users,
  UserPlus,
  Clock,
  Target,
  Sparkles,
  Check,
  X,
  Send,
  Calendar,
  MessageCircle,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import { findMatches } from '../utils/matchingEngine';
import { LANGUAGES, LEARNING_GOALS, LEVEL_LABELS } from '../types';
import { isChatFrozen, getRemainingFreezeTime, isUserBlocked } from '../utils/safetyManager';

export function MatchPage() {
  const navigate = useNavigate();
  const currentUser = useAppStore((s) => s.currentUser);
  const users = useAppStore((s) => s.users);
  const matchPairs = useAppStore((s) => s.matchPairs);
  const matchRequests = useAppStore((s) => s.matchRequests);
  const frozenChats = useAppStore((s) => s.frozenChats);
  const blocks = useAppStore((s) => s.blocks);
  const sendMatchRequest = useAppStore((s) => s.sendMatchRequest);
  const respondMatchRequest = useAppStore((s) => s.respondMatchRequest);
  const cancelMatch = useAppStore((s) => s.cancelMatch);
  const blockUser = useAppStore((s) => s.blockUser);

  const [activeTab, setActiveTab] = useState<'discover' | 'requests' | 'matched'>('discover');

  const matches = useMemo(() => {
    const matchedIds = new Set<string>();
    matchPairs.forEach((p) => {
      if (p.userAId === currentUser.id) matchedIds.add(p.userBId);
      if (p.userBId === currentUser.id) matchedIds.add(p.userAId);
    });
    matchRequests.forEach((r) => {
      if (r.fromUserId === currentUser.id && r.status === 'pending') matchedIds.add(r.toUserId);
      if (r.toUserId === currentUser.id) matchedIds.add(r.fromUserId);
    });

    return findMatches(currentUser, users).filter(
      (m) =>
        !matchedIds.has(m.user.id) &&
        !isUserBlocked(blocks, currentUser.id, m.user.id)
    );
  }, [currentUser, users, matchPairs, matchRequests, blocks]);

  const incomingRequests = matchRequests.filter(
    (r) => r.toUserId === currentUser.id && r.status === 'pending'
  );
  const outgoingRequests = matchRequests.filter(
    (r) => r.fromUserId === currentUser.id && r.status === 'pending'
  );

  const myMatches = matchPairs
    .filter((p) => p.userAId === currentUser.id || p.userBId === currentUser.id)
    .map((p) => {
      const partnerId = p.userAId === currentUser.id ? p.userBId : p.userAId;
      return {
        pair: p,
        user: users.find((u) => u.id === partnerId)!,
        frozen: isChatFrozen(frozenChats, currentUser.id, partnerId),
      };
    })
    .filter((m) => m.user);

  const tabs: { key: 'discover' | 'requests' | 'matched'; label: string; icon: typeof Sparkles; count?: number }[] = [
    { key: 'discover', label: '发现语伴', icon: Sparkles },
    { key: 'requests', label: '匹配请求', icon: UserPlus, count: incomingRequests.length },
    { key: 'matched', label: '我的语伴', icon: Users, count: myMatches.length },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-600">匹配中心</h1>
        <p className="text-navy-400 mt-1">基于语言互补、时区重叠、目标一致的智能双向匹配</p>
      </div>

      <div className="flex gap-2 bg-white p-2 rounded-2xl shadow-soft w-fit">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-navy-500 to-navy-600 text-white shadow-soft'
                  : 'text-navy-500 hover:bg-cream-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {tab.count > 0 && (
                <span
                  className={`min-w-[20px] h-5 px-1.5 rounded-full text-xs flex items-center justify-center ${
                    isActive ? 'bg-white/20 text-white' : 'bg-coral-500 text-white'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeTab === 'discover' && (
        <div className="grid md:grid-cols-2 gap-5">
          {matches.length === 0 && (
            <div className="col-span-2 card text-center py-16">
              <Sparkles className="w-12 h-12 mx-auto text-cream-300 mb-4" />
              <p className="text-navy-500">暂未找到合适的语伴</p>
              <p className="text-navy-400 text-sm mt-1">请完善你的档案以获得更精准的匹配</p>
              <button onClick={() => navigate('/profile')} className="btn-primary mt-4">
                完善档案
              </button>
            </div>
          )}
          {matches.map((m, idx) => (
            <MatchCard key={m.user.id} match={m} index={idx}>
              <button
                onClick={() => sendMatchRequest(m.user.id)}
                className="btn-accent w-full flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                发送匹配请求
              </button>
            </MatchCard>
          ))}
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="space-y-6">
          {incomingRequests.length > 0 && (
            <div>
              <h3 className="section-title text-lg">收到的请求</h3>
              <div className="grid md:grid-cols-2 gap-5">
                {incomingRequests.map((req) => {
                  const user = users.find((u) => u.id === req.fromUserId);
                  if (!user) return null;
                  const matchResult = findMatches(currentUser, [user])[0];
                  return (
                    <MatchCard key={req.id} match={matchResult || { user, matchScore: 70, languageComplementarity: true, timezoneOverlap: 3, goalSimilarity: 0.8, interestSimilarity: 0.5 }}>
                      <div className="flex gap-2">
                        <button
                          onClick={() => respondMatchRequest(req.id, false)}
                          className="btn-secondary flex-1 flex items-center justify-center gap-2"
                        >
                          <X className="w-4 h-4" />
                          拒绝
                        </button>
                        <button
                          onClick={() => respondMatchRequest(req.id, true)}
                          className="btn-success flex-1 flex items-center justify-center gap-2"
                        >
                          <Check className="w-4 h-4" />
                          接受
                        </button>
                      </div>
                    </MatchCard>
                  );
                })}
              </div>
            </div>
          )}

          {outgoingRequests.length > 0 && (
            <div>
              <h3 className="section-title text-lg">已发送的请求</h3>
              <div className="grid md:grid-cols-2 gap-5">
                {outgoingRequests.map((req) => {
                  const user = users.find((u) => u.id === req.toUserId);
                  if (!user) return null;
                  const matchResult = findMatches(currentUser, [user])[0];
                  return (
                    <MatchCard key={req.id} match={matchResult || { user, matchScore: 70, languageComplementarity: true, timezoneOverlap: 3, goalSimilarity: 0.8, interestSimilarity: 0.5 }}>
                      <div className="text-center py-2">
                        <span className="tag-navy">
                          <Clock className="w-3 h-3 mr-1" />
                          等待对方回应...
                        </span>
                      </div>
                    </MatchCard>
                  );
                })}
              </div>
            </div>
          )}

          {incomingRequests.length === 0 && outgoingRequests.length === 0 && (
            <div className="card text-center py-16">
              <UserPlus className="w-12 h-12 mx-auto text-cream-300 mb-4" />
              <p className="text-navy-500">暂无匹配请求</p>
              <p className="text-navy-400 text-sm mt-1">去发现页寻找你的语伴吧</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'matched' && (
        <div className="grid md:grid-cols-2 gap-5">
          {myMatches.length === 0 && (
            <div className="col-span-2 card text-center py-16">
              <Users className="w-12 h-12 mx-auto text-cream-300 mb-4" />
              <p className="text-navy-500">你还没有语伴</p>
              <p className="text-navy-400 text-sm mt-1">互相发送并接受请求后才能成为语伴</p>
            </div>
          )}
          {myMatches.map(({ pair, user, frozen }) => {
            const matchResult = findMatches(currentUser, [user])[0];
            return (
              <MatchCard
                key={pair.id}
                match={matchResult || { user, matchScore: pair.matchScore, languageComplementarity: true, timezoneOverlap: 3, goalSimilarity: 0.8, interestSimilarity: 0.5 }}
                matchScoreOverride={pair.matchScore}
              >
                {frozen && (
                  <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-100 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-red-600">聊天已冻结</p>
                      <p className="text-xs text-red-500">剩余 {getRemainingFreezeTime(frozen)} 小时</p>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => navigate('/booking')}
                    className="btn-primary py-2 text-sm flex items-center justify-center gap-1.5"
                  >
                    <Calendar className="w-4 h-4" />
                    预约会话
                  </button>
                  <button
                    onClick={() => navigate('/notes')}
                    className="btn-secondary py-2 text-sm flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    学习笔记
                  </button>
                </div>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => cancelMatch(user.id)}
                    className="btn-ghost py-1.5 text-xs flex-1 text-navy-400 hover:text-red-500 flex items-center justify-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    解除匹配
                  </button>
                  <button
                    onClick={() => {
                      blockUser(user.id);
                      cancelMatch(user.id);
                    }}
                    className="btn-ghost py-1.5 text-xs flex-1 text-navy-400 hover:text-red-500 flex items-center justify-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    拉黑用户
                  </button>
                </div>
              </MatchCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface MatchCardProps {
  match: {
    user: ReturnType<typeof useAppStore.getState>['users'][0];
    matchScore: number;
    languageComplementarity: boolean;
    timezoneOverlap: number;
    goalSimilarity: number;
    interestSimilarity: number;
  };
  matchScoreOverride?: number;
  index?: number;
  children: React.ReactNode;
}

function MatchCard({ match, matchScoreOverride, index = 0, children }: MatchCardProps) {
  const { user } = match;
  const score = matchScoreOverride ?? match.matchScore;
  const nativeLang = LANGUAGES.find((l) => l.code === user.nativeLanguage);
  const learningLang = LANGUAGES.find((l) => l.code === user.learningLanguage);
  const goal = LEARNING_GOALS.find((g) => g.value === user.learningGoal);

  const scoreColor =
    score >= 85 ? 'from-mint-400 to-mint-500' : score >= 60 ? 'from-coral-400 to-coral-500' : 'from-navy-300 to-navy-400';

  return (
    <div
      className="card-hover animate-slide-up"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-start gap-4">
        <img
          src={user.avatar}
          alt={user.name}
          className="w-14 h-14 rounded-2xl border-2 border-cream-100"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-navy-700 text-lg">{user.name}</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="tag-mint text-xs">
                  {nativeLang?.flag} {LEVEL_LABELS[user.level]}
                </span>
                <span className="text-navy-300">→</span>
                <span className="tag-coral text-xs">
                  {learningLang?.flag}
                </span>
              </div>
            </div>
            <div className="text-center">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${scoreColor} text-white flex items-center justify-center font-bold text-lg shadow-soft`}
              >
                {score}
              </div>
              <p className="text-[10px] text-navy-400 mt-0.5">匹配度</p>
            </div>
          </div>

          <p className="text-sm text-navy-500 mt-2 line-clamp-2">{user.bio}</p>

          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <Clock className="w-3.5 h-3.5 text-mint-500" />
              <span className="text-navy-500">时区重叠</span>
              <span className="tag-mint">{match.timezoneOverlap}h/天</span>
              {match.languageComplementarity && <span className="tag-navy">语言互补</span>}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Target className="w-3.5 h-3.5 text-coral-500" />
              <span className="text-navy-500">目标</span>
              <span className="tag-coral">
                {goal?.icon} {goal?.label}
              </span>
            </div>
            {user.interests.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {user.interests.slice(0, 4).map((i) => (
                  <span key={i} className="tag bg-cream-100 text-navy-500 text-[10px]">
                    #{i}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

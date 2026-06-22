export type LanguageLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type LearningGoal = 'daily' | 'exam' | 'business' | 'travel' | 'academic' | 'hobby';

export type MatchRequestStatus = 'pending' | 'accepted' | 'rejected';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export type NoteType = 'vocabulary' | 'grammar' | 'review';

export type ReportType = 'harassment' | 'spam' | 'inappropriate' | 'fraud' | 'other';

export type ReportStatus = 'pending' | 'reviewing' | 'frozen' | 'resolved' | 'rejected';

export interface User {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  nativeLanguage: string;
  learningLanguage: string;
  level: LanguageLevel;
  timezone: string;
  timezoneOffset: number;
  interests: string[];
  learningGoal: LearningGoal;
  activeHours: [number, number];
}

export interface MatchResult {
  user: User;
  matchScore: number;
  languageComplementarity: boolean;
  timezoneOverlap: number;
  goalSimilarity: number;
  interestSimilarity: number;
}

export interface MatchRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: MatchRequestStatus;
  createdAt: string;
}

export interface MatchPair {
  id: string;
  userAId: string;
  userBId: string;
  matchScore: number;
  matchedAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  partnerId: string;
  date: string;
  timeSlot: string;
  duration: 30 | 45 | 60;
  topic: string;
  notes: string;
  status: BookingStatus;
}

export interface Checkin {
  id: string;
  userId: string;
  date: string;
  minutes: number;
  activity: string;
}

export interface Note {
  id: string;
  userId: string;
  partnerId?: string;
  type: NoteType;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reportedId: string;
  type: ReportType;
  description: string;
  evidence?: string;
  status: ReportStatus;
  createdAt: string;
  frozenUntil?: string;
}

export interface BlockEntry {
  id: string;
  userId: string;
  blockedUserId: string;
  createdAt: string;
}

export interface FrozenChat {
  id: string;
  userAId: string;
  userBId: string;
  frozenUntil: string;
  reason: string;
  reportId?: string;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  totalDays: number;
  totalMinutes: number;
  weeklyMinutes: number[];
}

export const LANGUAGES = [
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
] as const;

export const LEARNING_GOALS: { value: LearningGoal; label: string; icon: string }[] = [
  { value: 'daily', label: '日常对话', icon: '💬' },
  { value: 'exam', label: '备考应试', icon: '📝' },
  { value: 'business', label: '商务交流', icon: '💼' },
  { value: 'travel', label: '旅行使用', icon: '✈️' },
  { value: 'academic', label: '学术研究', icon: '🎓' },
  { value: 'hobby', label: '兴趣爱好', icon: '🎯' },
];

export const LANGUAGE_LEVELS: LanguageLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const LEVEL_LABELS: Record<LanguageLevel, string> = {
  A1: '入门',
  A2: '初级',
  B1: '中级',
  B2: '中高级',
  C1: '高级',
  C2: '母语级',
};

export const INTEREST_TAGS = [
  '电影', '音乐', '阅读', '旅行', '美食', '运动', '科技',
  '艺术', '摄影', '游戏', '时尚', '历史', '自然', '商业',
  '心理学', '编程', '瑜伽', '咖啡', '宠物', '动漫'
];

export const TIMEZONES = [
  { value: 'UTC-12', label: 'UTC-12 贝克岛', offset: -12 },
  { value: 'UTC-8', label: 'UTC-8 太平洋时间(美西)', offset: -8 },
  { value: 'UTC-5', label: 'UTC-5 美东时间', offset: -5 },
  { value: 'UTC+0', label: 'UTC+0 格林威治', offset: 0 },
  { value: 'UTC+1', label: 'UTC+1 中欧时间', offset: 1 },
  { value: 'UTC+8', label: 'UTC+8 北京时间', offset: 8 },
  { value: 'UTC+9', label: 'UTC+9 东京时间', offset: 9 },
  { value: 'UTC+10', label: 'UTC+10 悉尼时间', offset: 10 },
];

export const SENSITIVE_WORDS = [
  '垃圾邮件', '广告推销', '欺诈', '骗子', '诈骗',
  '骚扰', '侮辱', '仇恨', '暴力', '威胁',
  'spam', 'scam', 'fraud', 'harass', 'hate'
];

export const REPORT_TYPES: { value: ReportType; label: string; icon: string }[] = [
  { value: 'harassment', label: '骚扰/欺凌', icon: '😤' },
  { value: 'spam', label: '垃圾信息/广告', icon: '📧' },
  { value: 'inappropriate', label: '不当内容', icon: '🚫' },
  { value: 'fraud', label: '欺诈行为', icon: '⚠️' },
  { value: 'other', label: '其他原因', icon: '📝' },
];

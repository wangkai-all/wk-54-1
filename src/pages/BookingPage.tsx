import { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Video,
  MessageSquare,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  AlertCircle,
} from 'lucide-react';
import { useAppStore } from '../store';
import { todayStr, addDays, formatDate } from '../utils/storage';
import { LANGUAGES, LEVEL_LABELS } from '../types';

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00', '22:00',
];

const DURATIONS = [30, 45, 60] as const;

const TOPIC_SUGGESTIONS = [
  '日常对话练习', '文化交流', '语法纠正', '词汇扩展',
  '商务英语', '旅游会话', '自由讨论', '发音练习',
];

export function BookingPage() {
  const currentUser = useAppStore((s) => s.currentUser);
  const users = useAppStore((s) => s.users);
  const matchPairs = useAppStore((s) => s.matchPairs);
  const bookings = useAppStore((s) => s.bookings);
  const addBooking = useAppStore((s) => s.addBooking);
  const cancelBooking = useAppStore((s) => s.cancelBooking);

  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [formData, setFormData] = useState<{
    partnerId: string;
    timeSlot: string;
    duration: 30 | 45 | 60;
    topic: string;
    notes: string;
  }>({
    partnerId: '',
    timeSlot: '20:00',
    duration: 45,
    topic: '',
    notes: '',
  });

  const matchedPartners = useMemo(() => {
    const partnerIds = new Set<string>();
    matchPairs.forEach((p) => {
      if (p.userAId === currentUser.id) partnerIds.add(p.userBId);
      if (p.userBId === currentUser.id) partnerIds.add(p.userAId);
    });
    return users.filter((u) => partnerIds.has(u.id));
  }, [matchPairs, users, currentUser.id]);

  const userBookings = useMemo(() => {
    return bookings.filter(
      (b) => b.userId === currentUser.id || b.partnerId === currentUser.id
    );
  }, [bookings, currentUser.id]);

  const upcomingBookings = userBookings
    .filter((b) => ['pending', 'confirmed'].includes(b.status) && b.date >= todayStr())
    .sort((a, b) => (a.date + a.timeSlot).localeCompare(b.date + b.timeSlot));

  const pastBookings = userBookings
    .filter((b) => ['completed', 'cancelled'].includes(b.status) || b.date < todayStr())
    .sort((a, b) => (b.date + b.timeSlot).localeCompare(a.date + a.timeSlot))
    .slice(0, 5);

  const bookedSlots = useMemo(() => {
    const slots = new Set<string>();
    userBookings
      .filter((b) => ['pending', 'confirmed'].includes(b.status))
      .forEach((b) => slots.add(`${b.date}-${b.timeSlot}`));
    return slots;
  }, [userBookings]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: (string | null)[] = [];

    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }
    for (let d = 1; d <= lastDay.getDate(); d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push(dateStr);
    }
    return days;
  }, [currentMonth]);

  const handleSubmit = () => {
    if (!formData.partnerId || !formData.topic) return;
    addBooking({ ...formData, date: selectedDate });
    setShowModal(false);
    setFormData({ partnerId: '', timeSlot: '20:00', duration: 45, topic: '', notes: '' });
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-coral-50 text-coral-600',
    confirmed: 'bg-mint-50 text-mint-600',
    cancelled: 'bg-cream-200 text-navy-400',
    completed: 'bg-navy-50 text-navy-600',
  };

  const statusLabels: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    cancelled: '已取消',
    completed: '已完成',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-600">会话预约</h1>
          <p className="text-navy-400 mt-1">预约视频会话，和语伴一起练习语言</p>
        </div>
        {matchedPartners.length > 0 && (
          <button
            onClick={() => {
              if (matchedPartners[0]) {
                setFormData((f) => ({ ...f, partnerId: matchedPartners[0].id }));
              }
              setShowModal(true);
            }}
            className="btn-accent flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            新建预约
          </button>
        )}
      </div>

      {matchedPartners.length === 0 && (
        <div className="card text-center py-12">
          <Video className="w-12 h-12 mx-auto text-cream-300 mb-4" />
          <p className="text-navy-500">你还没有匹配的语伴</p>
          <p className="text-navy-400 text-sm mt-1">请先前往匹配中心找到你的语伴</p>
        </div>
      )}

      {matchedPartners.length > 0 && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="card lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-navy-600 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-coral-500" />
                选择日期
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                  className="p-2 rounded-lg hover:bg-cream-100 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-navy-500" />
                </button>
                <span className="font-semibold text-navy-600 min-w-[120px] text-center">
                  {currentMonth.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' })}
                </span>
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                  className="p-2 rounded-lg hover:bg-cream-100 transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-navy-500" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {['日', '一', '二', '三', '四', '五', '六'].map((d) => (
                <div key={d} className="text-center text-xs font-semibold text-navy-400 py-2">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((date, idx) => {
                if (!date) return <div key={idx} />;
                const isToday = date === todayStr();
                const isSelected = date === selectedDate;
                const isPast = date < todayStr();
                const hasBooking = userBookings.some(
                  (b) => b.date === date && ['pending', 'confirmed'].includes(b.status)
                );

                return (
                  <button
                    key={date}
                    disabled={isPast}
                    onClick={() => setSelectedDate(date)}
                    className={`aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-medium transition-all relative ${
                      isSelected
                        ? 'bg-gradient-to-br from-navy-500 to-navy-600 text-white shadow-card'
                        : isPast
                        ? 'text-cream-300 cursor-not-allowed'
                        : 'text-navy-600 hover:bg-cream-100'
                    }`}
                  >
                    {new Date(date).getDate()}
                    {hasBooking && (
                      <div
                        className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                          isSelected ? 'bg-white' : 'bg-coral-500'
                        }`}
                      />
                    )}
                    {isToday && !isSelected && (
                      <div className="absolute inset-0 rounded-xl border-2 border-coral-400" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 pt-6 border-t border-cream-200">
              <h4 className="font-semibold text-navy-600 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-mint-500" />
                {selectedDate} 可用时段
              </h4>
              <div className="grid grid-cols-5 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const isBooked = bookedSlots.has(`${selectedDate}-${slot}`);
                  const isSelected = formData.timeSlot === slot;
                  return (
                    <button
                      key={slot}
                      disabled={isBooked}
                      onClick={() => setFormData({ ...formData, timeSlot: slot })}
                      className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                        isSelected
                          ? 'bg-gradient-to-r from-navy-500 to-navy-600 text-white shadow-soft'
                          : isBooked
                          ? 'bg-cream-100 text-cream-300 cursor-not-allowed line-through'
                          : 'bg-cream-50 text-navy-600 hover:bg-navy-50'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card">
              <h3 className="font-display text-lg font-bold text-navy-600 mb-4">即将到来</h3>
              {upcomingBookings.length === 0 ? (
                <p className="text-navy-400 text-sm text-center py-4">暂无预约</p>
              ) : (
                <div className="space-y-3">
                  {upcomingBookings.map((b) => {
                    const partner = users.find(
                      (u) => u.id === (b.userId === currentUser.id ? b.partnerId : b.userId)
                    );
                    return (
                      <div
                        key={b.id}
                        className="p-3 rounded-xl bg-cream-50 border border-cream-200"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <img
                              src={partner?.avatar}
                              alt=""
                              className="w-8 h-8 rounded-full"
                            />
                            <span className="font-semibold text-sm text-navy-600">
                              {partner?.name}
                            </span>
                          </div>
                          <span className={`tag text-[10px] ${statusColors[b.status]}`}>
                            {statusLabels[b.status]}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-navy-500">
                          <Calendar className="w-3 h-3" />
                          {b.date} {b.timeSlot}
                          <span className="text-navy-300">·</span>
                          <Clock className="w-3 h-3" />
                          {b.duration}分钟
                        </div>
                        <p className="text-xs text-navy-600 mt-1.5 font-medium">{b.topic}</p>
                        {b.status !== 'completed' && b.status !== 'cancelled' && (
                          <button
                            onClick={() => cancelBooking(b.id)}
                            className="text-xs text-red-400 hover:text-red-500 mt-2 flex items-center gap-1"
                          >
                            <X className="w-3 h-3" />
                            取消预约
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {pastBookings.length > 0 && (
              <div className="card">
                <h3 className="font-display text-lg font-bold text-navy-600 mb-4">历史记录</h3>
                <div className="space-y-2">
                  {pastBookings.map((b) => {
                    const partner = users.find(
                      (u) => u.id === (b.userId === currentUser.id ? b.partnerId : b.userId)
                    );
                    return (
                      <div
                        key={b.id}
                        className="flex items-center justify-between py-2 border-b border-cream-100 last:border-0"
                      >
                        <div className="flex items-center gap-2">
                          <img src={partner?.avatar} alt="" className="w-6 h-6 rounded-full" />
                          <div>
                            <p className="text-sm font-medium text-navy-600">{partner?.name}</p>
                            <p className="text-xs text-navy-400">
                              {b.date} · {b.duration}分钟
                            </p>
                          </div>
                        </div>
                        <span className={`tag text-[10px] ${statusColors[b.status]}`}>
                          {statusLabels[b.status]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-card w-full max-w-lg animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-cream-200">
              <h3 className="font-display text-xl font-bold text-navy-600 flex items-center gap-2">
                <Plus className="w-5 h-5 text-coral-500" />
                新建会话预约
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-cream-100 transition-colors"
              >
                <X className="w-5 h-5 text-navy-500" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="label-base">选择语伴</label>
                <div className="grid grid-cols-2 gap-2">
                  {matchedPartners.map((p) => {
                    const lang = LANGUAGES.find((l) => l.code === p.nativeLanguage);
                    return (
                      <button
                        key={p.id}
                        onClick={() => setFormData({ ...formData, partnerId: p.id })}
                        className={`p-3 rounded-xl border-2 flex items-center gap-2 transition-all ${
                          formData.partnerId === p.id
                            ? 'border-navy-400 bg-navy-50'
                            : 'border-cream-200 hover:border-cream-300'
                        }`}
                      >
                        <img src={p.avatar} alt="" className="w-8 h-8 rounded-full" />
                        <div className="text-left">
                          <p className="text-sm font-semibold text-navy-600">{p.name}</p>
                          <p className="text-xs text-navy-400">
                            {lang?.flag} {LEVEL_LABELS[p.level]}
                          </p>
                        </div>
                        {formData.partnerId === p.id && (
                          <Check className="w-4 h-4 text-navy-500 ml-auto" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-base">日期</label>
                  <input
                    type="date"
                    value={selectedDate}
                    min={todayStr()}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="input-base"
                  />
                </div>
                <div>
                  <label className="label-base">时间</label>
                  <select
                    className="input-base"
                    value={formData.timeSlot}
                    onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                  >
                    {TIME_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="label-base">会话时长</label>
                <div className="grid grid-cols-3 gap-2">
                  {DURATIONS.map((d) => (
                    <button
                      key={d}
                      onClick={() => setFormData({ ...formData, duration: d })}
                      className={`py-2.5 rounded-xl font-semibold transition-all ${
                        formData.duration === d
                          ? 'bg-gradient-to-r from-mint-400 to-mint-500 text-white shadow-soft'
                          : 'bg-cream-50 text-navy-600 hover:bg-cream-100'
                      }`}
                    >
                      {d} 分钟
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label-base">会话主题</label>
                {!formData.topic && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {TOPIC_SUGGESTIONS.map((t) => (
                      <button
                        key={t}
                        onClick={() => setFormData({ ...formData, topic: t })}
                        className="tag bg-cream-100 text-navy-500 hover:bg-cream-200"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}
                <input
                  type="text"
                  className="input-base"
                  placeholder="输入会话主题..."
                  value={formData.topic}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                />
              </div>

              <div>
                <label className="label-base">备注</label>
                <textarea
                  className="input-base min-h-[60px]"
                  placeholder="给语伴留言..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-cream-200">
              <button
                onClick={() => setShowModal(false)}
                className="btn-secondary flex-1"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={!formData.partnerId || !formData.topic}
                className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Video className="w-4 h-4" />
                确认预约
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

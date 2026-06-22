import { useState, useMemo } from 'react';
import {
  NotebookPen,
  BookOpen,
  MessageSquare,
  Plus,
  X,
  Search,
  Tag,
  Trash2,
  Filter,
  FileText,
  BookMarked,
} from 'lucide-react';
import { useAppStore } from '../store';
import { NoteType, LANGUAGES, LEVEL_LABELS } from '../types';
import { formatDateTime } from '../utils/storage';

const NOTE_TYPES: { value: NoteType; label: string; icon: typeof FileText; color: string }[] = [
  { value: 'vocabulary', label: '生词本', icon: BookMarked, color: 'from-coral-400 to-coral-500' },
  { value: 'grammar', label: '语法笔记', icon: BookOpen, color: 'from-navy-500 to-navy-600' },
  { value: 'review', label: '互评反馈', icon: MessageSquare, color: 'from-mint-400 to-mint-500' },
];

const SUGGESTED_TAGS = ['重要', '复习', '易错', '常用', '旅行', '商务', '考试'];

export function NotesPage() {
  const currentUser = useAppStore((s) => s.currentUser);
  const users = useAppStore((s) => s.users);
  const matchPairs = useAppStore((s) => s.matchPairs);
  const notes = useAppStore((s) => s.notes);
  const addNote = useAppStore((s) => s.addNote);
  const deleteNote = useAppStore((s) => s.deleteNote);

  const [showModal, setShowModal] = useState(false);
  const [activeFilter, setActiveFilter] = useState<NoteType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    type: 'vocabulary' as NoteType,
    title: '',
    content: '',
    partnerId: '',
    tags: [] as string[],
  });

  const matchedPartners = useMemo(() => {
    const partnerIds = new Set<string>();
    matchPairs.forEach((p) => {
      if (p.userAId === currentUser.id) partnerIds.add(p.userBId);
      if (p.userBId === currentUser.id) partnerIds.add(p.userAId);
    });
    return users.filter((u) => partnerIds.has(u.id));
  }, [matchPairs, users, currentUser.id]);

  const userNotes = useMemo(() => {
    return notes
      .filter((n) => n.userId === currentUser.id)
      .filter((n) => activeFilter === 'all' || n.type === activeFilter)
      .filter((n) => !tagFilter || n.tags.includes(tagFilter))
      .filter(
        (n) =>
          !searchQuery ||
          n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [notes, currentUser.id, activeFilter, tagFilter, searchQuery]);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    notes.filter((n) => n.userId === currentUser.id).forEach((n) => n.tags.forEach((t) => tags.add(t)));
    return Array.from(tags);
  }, [notes, currentUser.id]);

  const toggleTag = (tag: string) => {
    if (formData.tags.includes(tag)) {
      setFormData({ ...formData, tags: formData.tags.filter((t) => t !== tag) });
    } else if (formData.tags.length < 5) {
      setFormData({ ...formData, tags: [...formData.tags, tag] });
    }
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.content) return;
    addNote(formData);
    setShowModal(false);
    setFormData({ type: 'vocabulary', title: '', content: '', partnerId: '', tags: [] });
  };

  const typeInfo = (type: NoteType) => NOTE_TYPES.find((t) => t.value === type)!;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-600">纠错笔记</h1>
          <p className="text-navy-400 mt-1">记录生词、语法要点和语伴互评反馈</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-accent flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          新建笔记
        </button>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex gap-2 bg-white p-1.5 rounded-xl shadow-soft">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
              activeFilter === 'all'
                ? 'bg-gradient-to-r from-navy-500 to-navy-600 text-white shadow-soft'
                : 'text-navy-500 hover:bg-cream-100'
            }`}
          >
            全部
          </button>
          {NOTE_TYPES.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.value}
                onClick={() => setActiveFilter(t.value)}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  activeFilter === t.value
                    ? `bg-gradient-to-r ${t.color} text-white shadow-soft`
                    : 'text-navy-500 hover:bg-cream-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-400" />
          <input
            type="text"
            placeholder="搜索笔记..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-base pl-10"
          />
        </div>
      </div>

      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-4 h-4 text-navy-400" />
          <span className="text-sm text-navy-400">标签筛选:</span>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
              className={`tag ${
                tagFilter === tag
                  ? 'bg-gradient-to-r from-mint-400 to-mint-500 text-white'
                  : 'bg-cream-100 text-navy-500 hover:bg-cream-200'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {userNotes.length === 0 ? (
        <div className="card text-center py-16">
          <NotebookPen className="w-12 h-12 mx-auto text-cream-300 mb-4" />
          <p className="text-navy-500">暂无笔记</p>
          <p className="text-navy-400 text-sm mt-1">点击右上角按钮创建你的第一条笔记</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {userNotes.map((note, idx) => {
            const info = typeInfo(note.type);
            const Icon = info.icon;
            const partner = note.partnerId ? users.find((u) => u.id === note.partnerId) : null;
            return (
              <div
                key={note.id}
                className="card-hover animate-slide-up group"
                style={{ animationDelay: `${idx * 30}ms` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${info.color} flex items-center justify-center text-white shadow-soft`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <button
                    onClick={() => deleteNote(note.id)}
                    className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 text-navy-300 hover:text-red-500 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="font-bold text-navy-700 mb-2 line-clamp-1">{note.title}</h3>
                <p className="text-sm text-navy-500 line-clamp-3 whitespace-pre-line mb-3">
                  {note.content}
                </p>

                {note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {note.tags.map((t) => (
                      <span key={t} className="tag bg-cream-100 text-navy-500 text-[10px]">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-cream-100">
                  <span className="text-xs text-navy-400">
                    {formatDateTime(note.createdAt)}
                  </span>
                  {partner && (
                    <div className="flex items-center gap-1.5">
                      <img src={partner.avatar} alt="" className="w-5 h-5 rounded-full" />
                      <span className="text-xs text-navy-500 font-medium">{partner.name}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-card w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-cream-200 sticky top-0 bg-white">
              <h3 className="font-display text-xl font-bold text-navy-600 flex items-center gap-2">
                <Plus className="w-5 h-5 text-coral-500" />
                新建笔记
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
                <label className="label-base">笔记类型</label>
                <div className="grid grid-cols-3 gap-2">
                  {NOTE_TYPES.map((t) => {
                    const Icon = t.icon;
                    const isActive = formData.type === t.value;
                    return (
                      <button
                        key={t.value}
                        onClick={() => setFormData({ ...formData, type: t.value })}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          isActive
                            ? 'border-navy-400 bg-navy-50'
                            : 'border-cream-200 hover:border-cream-300'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg mx-auto mb-1.5 bg-gradient-to-br ${t.color} flex items-center justify-center text-white`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <p className="text-xs font-semibold text-navy-600 text-center">{t.label}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="label-base">标题</label>
                <input
                  type="text"
                  className="input-base"
                  placeholder="给笔记起个标题..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="label-base">内容</label>
                <textarea
                  className="input-base min-h-[120px] font-mono text-sm"
                  placeholder="记录生词、语法点或语伴反馈..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                />
              </div>

              {matchedPartners.length > 0 && (
                <div>
                  <label className="label-base">关联语伴（可选）</label>
                  <select
                    className="input-base"
                    value={formData.partnerId}
                    onChange={(e) => setFormData({ ...formData, partnerId: e.target.value })}
                  >
                    <option value="">不关联</option>
                    {matchedPartners.map((p) => {
                      const lang = LANGUAGES.find((l) => l.code === p.nativeLanguage);
                      return (
                        <option key={p.id} value={p.id}>
                          {p.name} ({lang?.flag} {LEVEL_LABELS[p.level]})
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              <div>
                <label className="label-base">标签（最多5个）</label>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_TAGS.map((t) => {
                    const isSelected = formData.tags.includes(t);
                    return (
                      <button
                        key={t}
                        onClick={() => toggleTag(t)}
                        className={`tag transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-mint-400 to-mint-500 text-white'
                            : 'bg-cream-100 text-navy-500 hover:bg-cream-200'
                        }`}
                      >
                        #{t}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-cream-200 sticky bottom-0 bg-white">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={!formData.title || !formData.content}
                className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <NotebookPen className="w-4 h-4" />
                保存笔记
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

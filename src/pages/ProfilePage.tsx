import { useState } from 'react';
import { User, Languages, Clock, Target, Tags, Edit3, Save, X } from 'lucide-react';
import { useAppStore } from '../store';
import {
  LANGUAGES,
  LANGUAGE_LEVELS,
  LEVEL_LABELS,
  LEARNING_GOALS,
  INTEREST_TAGS,
  TIMEZONES,
} from '../types';

export function ProfilePage() {
  const currentUser = useAppStore((s) => s.currentUser);
  const updateUser = useAppStore((s) => s.updateUser);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(currentUser);

  const handleSave = () => {
    updateUser(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData(currentUser);
    setIsEditing(false);
  };

  const toggleInterest = (tag: string) => {
    if (formData.interests.includes(tag)) {
      setFormData({ ...formData, interests: formData.interests.filter((i) => i !== tag) });
    } else if (formData.interests.length < 8) {
      setFormData({ ...formData, interests: [...formData.interests, tag] });
    }
  };

  const nativeLang = LANGUAGES.find((l) => l.code === formData.nativeLanguage);
  const learningLang = LANGUAGES.find((l) => l.code === formData.learningLanguage);
  const currentGoal = LEARNING_GOALS.find((g) => g.value === formData.learningGoal);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-600">个人档案</h1>
          <p className="text-navy-400 mt-1">完善你的信息，获得更精准的语伴匹配</p>
        </div>
        {isEditing ? (
          <div className="flex gap-2">
            <button onClick={handleCancel} className="btn-secondary flex items-center gap-2">
              <X className="w-4 h-4" />
              取消
            </button>
            <button onClick={handleSave} className="btn-primary flex items-center gap-2">
              <Save className="w-4 h-4" />
              保存
            </button>
          </div>
        ) : (
          <button onClick={() => setIsEditing(true)} className="btn-accent flex items-center gap-2">
            <Edit3 className="w-4 h-4" />
            编辑档案
          </button>
        )}
      </div>

      <div className="card">
        <div className="flex gap-6 items-start">
          <img
            src={formData.avatar}
            alt={formData.name}
            className="w-24 h-24 rounded-2xl border-4 border-cream-100 shadow-soft"
          />
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="label-base">昵称</label>
                  <input
                    type="text"
                    className="input-base"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-base">个人简介</label>
                  <textarea
                    className="input-base min-h-[80px]"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  />
                </div>
              </div>
            ) : (
              <>
                <h2 className="font-display text-2xl font-bold text-navy-700">{formData.name}</h2>
                <p className="text-navy-500 mt-2 leading-relaxed">{formData.bio}</p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Languages className="w-5 h-5 text-coral-500" />
            <h3 className="font-display text-lg font-bold text-navy-600">语言设置</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="label-base">母语</label>
              {isEditing ? (
                <select
                  className="input-base"
                  value={formData.nativeLanguage}
                  onChange={(e) => setFormData({ ...formData, nativeLanguage: e.target.value })}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="tag-navy text-base px-4 py-2">
                  {nativeLang?.flag} {nativeLang?.name}
                </div>
              )}
            </div>
            <div>
              <label className="label-base">正在学习</label>
              {isEditing ? (
                <select
                  className="input-base"
                  value={formData.learningLanguage}
                  onChange={(e) => setFormData({ ...formData, learningLanguage: e.target.value })}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="tag-coral text-base px-4 py-2">
                  {learningLang?.flag} {learningLang?.name}
                </div>
              )}
            </div>
            <div>
              <label className="label-base">当前水平</label>
              {isEditing ? (
                <div className="grid grid-cols-6 gap-2">
                  {LANGUAGE_LEVELS.map((lv) => (
                    <button
                      key={lv}
                      onClick={() => setFormData({ ...formData, level: lv })}
                      className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                        formData.level === lv
                          ? 'bg-navy-500 text-white shadow-soft'
                          : 'bg-cream-100 text-navy-500 hover:bg-cream-200'
                      }`}
                    >
                      {lv}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-navy-600">{formData.level}</span>
                  <span className="text-navy-400">({LEVEL_LABELS[formData.level]})</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-mint-500" />
            <h3 className="font-display text-lg font-bold text-navy-600">时区与活跃时间</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="label-base">所在时区</label>
              {isEditing ? (
                <select
                  className="input-base"
                  value={formData.timezone}
                  onChange={(e) => {
                    const tz = TIMEZONES.find((t) => t.value === e.target.value);
                    setFormData({
                      ...formData,
                      timezone: e.target.value,
                      timezoneOffset: tz?.offset || 0,
                    });
                  }}
                >
                  {TIMEZONES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-navy-600 font-medium">{formData.timezone}</p>
              )}
            </div>
            <div>
              <label className="label-base">每日活跃时段</label>
              {isEditing ? (
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    max={23}
                    className="input-base w-24 text-center"
                    value={formData.activeHours[0]}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        activeHours: [parseInt(e.target.value) || 0, formData.activeHours[1]],
                      })
                    }
                  />
                  <span className="text-navy-400">至</span>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    className="input-base w-24 text-center"
                    value={formData.activeHours[1]}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        activeHours: [formData.activeHours[0], parseInt(e.target.value) || 0],
                      })
                    }
                  />
                  <span className="text-navy-400 text-sm">时</span>
                </div>
              ) : (
                <p className="text-navy-600 font-medium">
                  {formData.activeHours[0]}:00 - {formData.activeHours[1]}:00
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="card md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-coral-500" />
            <h3 className="font-display text-lg font-bold text-navy-600">学习目标</h3>
          </div>
          {isEditing ? (
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {LEARNING_GOALS.map((g) => (
                <button
                  key={g.value}
                  onClick={() => setFormData({ ...formData, learningGoal: g.value })}
                  className={`p-4 rounded-xl border-2 transition-all text-center ${
                    formData.learningGoal === g.value
                      ? 'border-coral-400 bg-coral-50 shadow-soft'
                      : 'border-cream-200 hover:border-cream-300 bg-white'
                  }`}
                >
                  <div className="text-2xl mb-1">{g.icon}</div>
                  <p className="text-sm font-semibold text-navy-600">{g.label}</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-3xl">{currentGoal?.icon}</span>
              <div>
                <p className="font-bold text-navy-600 text-lg">{currentGoal?.label}</p>
                <p className="text-sm text-navy-400">我们会根据目标为你推荐更合适的语伴</p>
              </div>
            </div>
          )}
        </div>

        <div className="card md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Tags className="w-5 h-5 text-mint-500" />
            <h3 className="font-display text-lg font-bold text-navy-600">
              兴趣标签 <span className="text-sm font-normal text-navy-400">（最多选择8个）</span>
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {INTEREST_TAGS.map((tag) => {
              const isSelected = formData.interests.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => isEditing && toggleInterest(tag)}
                  disabled={!isEditing && !isSelected}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    isSelected
                      ? 'bg-gradient-to-r from-mint-400 to-mint-500 text-white shadow-soft'
                      : isEditing
                      ? 'bg-cream-100 text-navy-500 hover:bg-cream-200'
                      : 'hidden'
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
          {!isEditing && formData.interests.length === 0 && (
            <p className="text-navy-400 text-sm">尚未添加兴趣标签，点击编辑添加</p>
          )}
        </div>
      </div>
    </div>
  );
}

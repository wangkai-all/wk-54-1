import { useState, useMemo } from 'react';
import {
  Shield,
  AlertTriangle,
  Ban,
  Lock,
  MessageSquareWarning,
  Check,
  X,
  Send,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Unlock,
  UserX,
  Search,
} from 'lucide-react';
import { useAppStore } from '../store';
import {
  REPORT_TYPES,
  ReportType,
  SENSITIVE_WORDS,
  ReportStatus,
} from '../types';
import {
  containsSensitiveWords,
  isChatFrozen,
  getRemainingFreezeTime,
  getFreezeStatusText,
} from '../utils/safetyManager';
import { formatDateTime } from '../utils/storage';

export function SafetyPage() {
  const currentUser = useAppStore((s) => s.currentUser);
  const users = useAppStore((s) => s.users);
  const matchPairs = useAppStore((s) => s.matchPairs);
  const reports = useAppStore((s) => s.reports);
  const blocks = useAppStore((s) => s.blocks);
  const frozenChats = useAppStore((s) => s.frozenChats);
  const submitReport = useAppStore((s) => s.submitReport);
  const blockUser = useAppStore((s) => s.blockUser);
  const unblockUser = useAppStore((s) => s.unblockUser);
  const thawChat = useAppStore((s) => s.thawChat);
  const checkMessageSafety = useAppStore((s) => s.checkMessageSafety);

  const [activeTab, setActiveTab] = useState<'report' | 'blocked' | 'frozen' | 'test'>('report');
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportData, setReportData] = useState({
    reportedId: '',
    type: 'harassment' as ReportType,
    description: '',
    evidence: '',
  });
  const [testMessage, setTestMessage] = useState('');
  const [testResult, setTestResult] = useState<{ safe: boolean; warning?: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const matchedPartners = useMemo(() => {
    const partnerIds = new Set<string>();
    matchPairs.forEach((p) => {
      if (p.userAId === currentUser.id) partnerIds.add(p.userBId);
      if (p.userBId === currentUser.id) partnerIds.add(p.userAId);
    });
    return users.filter((u) => partnerIds.has(u.id));
  }, [matchPairs, users, currentUser.id]);

  const myReports = reports.filter((r) => r.reporterId === currentUser.id);

  const myBlocks = blocks
    .filter((b) => b.userId === currentUser.id)
    .map((b) => ({ ...b, user: users.find((u) => u.id === b.blockedUserId) }))
    .filter((b) => b.user);

  const myFrozenChats = frozenChats
    .filter((fc) => fc.userAId === currentUser.id || fc.userBId === currentUser.id)
    .map((fc) => {
      const partnerId = fc.userAId === currentUser.id ? fc.userBId : fc.userAId;
      return { ...fc, partner: users.find((u) => u.id === partnerId) };
    });

  const statusColors: Record<ReportStatus, string> = {
    pending: 'bg-coral-50 text-coral-600',
    reviewing: 'bg-navy-50 text-navy-600',
    frozen: 'bg-red-50 text-red-600',
    resolved: 'bg-mint-50 text-mint-600',
    rejected: 'bg-cream-200 text-navy-400',
  };

  const tabs: { key: 'report' | 'blocked' | 'frozen' | 'test'; label: string; icon: typeof AlertTriangle; count?: number }[] = [
    { key: 'report', label: '提交举报', icon: AlertTriangle },
    { key: 'blocked', label: '拉黑名单', icon: Ban, count: myBlocks.length },
    { key: 'frozen', label: '冻结聊天', icon: Lock, count: myFrozenChats.length },
    { key: 'test', label: '敏感词检测', icon: MessageSquareWarning },
  ];

  const handleSubmitReport = () => {
    if (!reportData.reportedId || !reportData.description) return;
    const report = submitReport(reportData);
    setShowReportModal(false);
    setReportData({ reportedId: '', type: 'harassment', description: '', evidence: '' });
    setToast(
      report.status === 'frozen'
        ? '举报已提交，聊天已自动冻结'
        : '举报已提交，等待管理员审核'
    );
    setTimeout(() => setToast(null), 3000);
  };

  const handleTestMessage = () => {
    if (!testMessage.trim()) return;
    const result = checkMessageSafety(testMessage, 'test-user');
    setTestResult(result);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 bg-gradient-to-r from-navy-500 to-navy-600 text-white px-5 py-3 rounded-xl shadow-card z-50 animate-slide-up flex items-center gap-2">
          <ShieldCheck className="w-5 h-5" />
          {toast}
        </div>
      )}

      <div>
        <h1 className="font-display text-3xl font-bold text-navy-600 flex items-center gap-3">
          <Shield className="w-8 h-8 text-coral-500" />
          安全中心
        </h1>
        <p className="text-navy-400 mt-1">管理你的安全设置，保护良好的语言学习环境</p>
      </div>

      <div className="card bg-gradient-to-r from-navy-50 to-mint-50 border-mint-100">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-navy-500 to-mint-500 flex items-center justify-center text-white flex-shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-navy-700 text-lg mb-1">双向匹配与举报冻结机制</h3>
            <p className="text-sm text-navy-500 leading-relaxed">
              本平台采用<strong>双向匹配</strong>机制：双方需互相发送并接受匹配请求后才能成为语伴。
              当用户提交举报时，系统会<strong>自动检测敏感词</strong>，若触发阈值将<strong>立即冻结双方聊天通道</strong>（默认24小时），
              等待管理员审核。审核通过则永久封禁，误报则解除冻结。
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 bg-white p-2 rounded-2xl shadow-soft w-fit flex-wrap">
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
              {tab.count !== undefined && tab.count > 0 && (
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

      {activeTab === 'report' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-xl font-bold text-navy-600">举报记录</h3>
            {matchedPartners.length > 0 && (
              <button
                onClick={() => setShowReportModal(true)}
                className="btn-accent flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4" />
                提交新举报
              </button>
            )}
          </div>

          {matchedPartners.length === 0 && (
            <div className="card text-center py-12">
              <Shield className="w-12 h-12 mx-auto text-cream-300 mb-4" />
              <p className="text-navy-500">你还没有语伴</p>
              <p className="text-navy-400 text-sm mt-1">匹配成功后可在此举报违规用户</p>
            </div>
          )}

          {myReports.length === 0 && matchedPartners.length > 0 && (
            <div className="card text-center py-12">
              <ShieldCheck className="w-12 h-12 mx-auto text-mint-300 mb-4" />
              <p className="text-navy-500">暂无举报记录</p>
              <p className="text-navy-400 text-sm mt-1">遇到问题？点击上方按钮提交举报</p>
            </div>
          )}

          {myReports.length > 0 && (
            <div className="space-y-3">
              {myReports.map((r) => {
                const reported = users.find((u) => u.id === r.reportedId);
                const reportType = REPORT_TYPES.find((t) => t.value === r.type);
                return (
                  <div key={r.id} className="card">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <img
                          src={reported?.avatar}
                          alt=""
                          className="w-10 h-10 rounded-full"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-navy-700">{reported?.name}</p>
                            <span className={`tag text-[10px] ${statusColors[r.status]}`}>
                              {getFreezeStatusText(r.status)}
                            </span>
                          </div>
                          <p className="text-sm text-navy-500 mt-0.5 flex items-center gap-1.5">
                            <span>{reportType?.icon}</span>
                            {reportType?.label}
                          </p>
                          <p className="text-sm text-navy-500 mt-2">{r.description}</p>
                          <p className="text-xs text-navy-400 mt-2 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDateTime(r.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'blocked' && (
        <div className="space-y-3">
          {myBlocks.length === 0 && (
            <div className="card text-center py-12">
              <UserX className="w-12 h-12 mx-auto text-cream-300 mb-4" />
              <p className="text-navy-500">拉黑名单为空</p>
              <p className="text-navy-400 text-sm mt-1">你还没有拉黑任何用户</p>
            </div>
          )}
          {myBlocks.map((b) => (
            <div key={b.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={b.user?.avatar} alt="" className="w-12 h-12 rounded-full" />
                <div>
                  <p className="font-bold text-navy-700">{b.user?.name}</p>
                  <p className="text-xs text-navy-400">
                    拉黑时间：{formatDateTime(b.createdAt)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  unblockUser(b.blockedUserId);
                  setToast('已解除拉黑');
                  setTimeout(() => setToast(null), 2000);
                }}
                className="btn-secondary flex items-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                解除拉黑
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'frozen' && (
        <div className="space-y-3">
          {myFrozenChats.length === 0 && (
            <div className="card text-center py-12">
              <Lock className="w-12 h-12 mx-auto text-cream-300 mb-4" />
              <p className="text-navy-500">暂无冻结的聊天</p>
              <p className="text-navy-400 text-sm mt-1">所有聊天通道正常可用</p>
            </div>
          )}
          {myFrozenChats.map((fc) => {
            const remaining = getRemainingFreezeTime(fc);
            return (
              <div key={fc.id} className="card border-red-100 bg-red-50/30">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                      <Lock className="w-6 h-6 text-red-500" />
                    </div>
                    <div>
                      <p className="font-bold text-navy-700 flex items-center gap-2">
                        与 {fc.partner?.name} 的聊天已冻结
                      </p>
                      <p className="text-sm text-red-500">{fc.reason}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      thawChat(fc.id);
                      setToast('聊天已解冻');
                      setTimeout(() => setToast(null), 2000);
                    }}
                    className="btn-success flex items-center gap-2"
                  >
                    <Unlock className="w-4 h-4" />
                    申诉解冻
                  </button>
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-navy-500">剩余冻结时间</span>
                    <span className="font-bold text-red-500">{remaining} 小时</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="h-full bg-gradient-to-r from-red-400 to-red-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min((1 - remaining / 24) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'test' && (
        <div className="card">
          <h3 className="font-display text-xl font-bold text-navy-600 mb-2 flex items-center gap-2">
            <MessageSquareWarning className="w-5 h-5 text-coral-500" />
            敏感词实时检测
          </h3>
          <p className="text-sm text-navy-400 mb-4">
            输入文本测试敏感词过滤。检测到敏感词会触发聊天冻结机制。
          </p>

          <div className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-400" />
              <input
                type="text"
                className="input-base pl-10"
                placeholder="输入要测试的消息内容..."
                value={testMessage}
                onChange={(e) => {
                  setTestMessage(e.target.value);
                  setTestResult(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleTestMessage()}
              />
            </div>
            <button onClick={handleTestMessage} className="btn-primary flex items-center gap-2">
              <Send className="w-4 h-4" />
              检测
            </button>
          </div>

          {testResult && (
            <div
              className={`p-4 rounded-xl flex items-start gap-3 ${
                testResult.safe
                  ? 'bg-mint-50 border border-mint-100'
                  : 'bg-red-50 border border-red-100'
              }`}
            >
              {testResult.safe ? (
                <Check className="w-5 h-5 text-mint-500 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
              )}
              <div>
                <p
                  className={`font-bold ${
                    testResult.safe ? 'text-mint-600' : 'text-red-600'
                  }`}
                >
                  {testResult.safe ? '消息安全 ✓' : '检测到违规内容 ✗'}
                </p>
                {testResult.warning && (
                  <p className="text-sm text-red-500 mt-1">{testResult.warning}</p>
                )}
              </div>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-cream-200">
            <p className="text-sm font-semibold text-navy-600 mb-2">当前敏感词库：</p>
            <div className="flex flex-wrap gap-1.5">
              {SENSITIVE_WORDS.map((w) => {
                const { hasSensitive } = containsSensitiveWords(testMessage + w);
                return (
                  <span
                    key={w}
                    className={`tag ${
                      containsSensitiveWords(testMessage).words.includes(w)
                        ? 'bg-red-100 text-red-600 border border-red-200'
                        : 'bg-cream-100 text-navy-500'
                    }`}
                  >
                    {w}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showReportModal && (
        <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-card w-full max-w-lg animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-cream-200">
              <h3 className="font-display text-xl font-bold text-navy-600 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                提交举报
              </h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="p-2 rounded-lg hover:bg-cream-100 transition-colors"
              >
                <X className="w-5 h-5 text-navy-500" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="label-base">选择举报用户</label>
                <div className="grid grid-cols-2 gap-2">
                  {matchedPartners.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setReportData({ ...reportData, reportedId: p.id })}
                      className={`p-3 rounded-xl border-2 flex items-center gap-2 transition-all ${
                        reportData.reportedId === p.id
                          ? 'border-red-400 bg-red-50'
                          : 'border-cream-200 hover:border-cream-300'
                      }`}
                    >
                      <img src={p.avatar} alt="" className="w-8 h-8 rounded-full" />
                      <span className="text-sm font-semibold text-navy-600">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label-base">举报类型</label>
                <div className="grid grid-cols-2 gap-2">
                  {REPORT_TYPES.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setReportData({ ...reportData, type: t.value })}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        reportData.type === t.value
                          ? 'border-navy-400 bg-navy-50'
                          : 'border-cream-200 hover:border-cream-300'
                      }`}
                    >
                      <p className="text-xl mb-0.5">{t.icon}</p>
                      <p className="text-sm font-semibold text-navy-600">{t.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label-base">详细描述</label>
                <textarea
                  className="input-base min-h-[100px]"
                  placeholder="请详细描述违规行为，帮助我们更快处理..."
                  value={reportData.description}
                  onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
                />
              </div>

              <div>
                <label className="label-base">证据链接（可选）</label>
                <input
                  type="text"
                  className="input-base"
                  placeholder="截图链接或聊天记录位置..."
                  value={reportData.evidence}
                  onChange={(e) => setReportData({ ...reportData, evidence: e.target.value })}
                />
              </div>

              <div className="p-3 rounded-xl bg-coral-50 border border-coral-100 text-xs text-coral-700">
                <p className="font-semibold mb-1">⚠️ 举报处理说明</p>
                <p>
                  提交后系统将自动检测敏感词内容。若触发阈值，双方聊天通道将<strong>立即冻结24小时</strong>，
                  等待管理员审核。恶意举报将导致账号受限。
                </p>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-cream-200">
              <button onClick={() => setShowReportModal(false)} className="btn-secondary flex-1">
                取消
              </button>
              <button
                onClick={handleSubmitReport}
                disabled={!reportData.reportedId || !reportData.description}
                className="btn-danger flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                确认提交
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

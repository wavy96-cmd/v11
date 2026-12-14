import { useMemo, useState } from 'react';
import {
  Activity,
  Briefcase,
  Car,
  Clock,
  CreditCard,
  Globe,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  Newspaper,
  Palette,
  PiggyBank,
  Scale,
  Send,
  Shield,
  Smartphone,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserRound,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { MvuRealWorldSimMeta, MvuSnapshot } from '../types/ark';
import {
  createDefaultRealWorldSimMeta,
  formatRealWorldSimMoney,
} from '../utils/realWorldSimMvuHelper';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';

interface RealWorldSimMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  mcAvatarData?: string;
  storyDateLabel?: string;
  currentPageIndex?: number;
  sourcePageIndex?: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (text: string) => void;
}

type RealWorldSimTab = 'profile' | 'assets' | 'npcs' | 'phone';
type PhoneSubTab = 'messages' | 'moments' | 'news';

const ATTR_META: Array<{
  key: keyof MvuRealWorldSimMeta['player']['attributes'];
  code: string;
  label: string;
  accent: string;
}> = [
  { key: 'str', code: 'STR', label: 'Thể lực', accent: 'bg-rose-400' },
  { key: 'agi', code: 'AGI', label: 'Nhanh nhẹn', accent: 'bg-amber-400' },
  { key: 'con', code: 'CON', label: 'Sức bền', accent: 'bg-emerald-400' },
  { key: 'int', code: 'INT', label: 'Trí tuệ', accent: 'bg-sky-400' },
  { key: 'per', code: 'PER', label: 'Nhạy bén', accent: 'bg-indigo-400' },
  { key: 'cha', code: 'CHA', label: 'Sức hút', accent: 'bg-pink-400' },
];

const RELIABILITY_LABELS: Record<number, { label: string; cls: string }> = {
  1: { label: 'Cấp 1 · Tự trải nghiệm', cls: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200' },
  2: { label: 'Cấp 2 · Bằng chứng trực tiếp', cls: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200' },
  3: { label: 'Cấp 3 · Chính thức / Báo chí', cls: 'border-sky-400/30 bg-sky-500/15 text-sky-200' },
  4: { label: 'Cấp 4 · Người quen đáng tin', cls: 'border-sky-400/25 bg-sky-500/10 text-sky-300' },
  5: { label: 'Cấp 5 · Người quen thường', cls: 'border-slate-400/25 bg-slate-500/15 text-slate-300' },
  6: { label: 'Cấp 6 · Nhân chứng / Người lạ', cls: 'border-amber-400/25 bg-amber-500/10 text-amber-200' },
  7: { label: 'Cấp 7 · Mạng xã hội', cls: 'border-amber-400/35 bg-amber-500/15 text-amber-200' },
  8: { label: 'Cấp 8 · Tin đồn vỉa hè', cls: 'border-rose-400/35 bg-rose-500/15 text-rose-200' },
};

function getSkillLevelLabel(lv: number): string {
  if (lv <= 0) return 'Chưa biết';
  if (lv === 1) return 'Nhập môn';
  if (lv === 2) return 'Thành thạo cơ bản';
  if (lv === 3) return 'Chuyên nghiệp';
  if (lv === 4) return 'Chuyên gia';
  return 'Đỉnh cao';
}

function getAttrTierLabel(val: number): string {
  if (val >= 17) return 'Đỉnh cao';
  if (val >= 14) return 'Nổi trội';
  if (val >= 11) return 'Khá tốt';
  if (val >= 8) return 'Trung bình';
  return 'Yếu';
}

export function RealWorldSimMvu({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
  onInjectAction,
}: RealWorldSimMvuProps) {
  const [activeTab, setActiveTab] = useState<RealWorldSimTab>('profile');
  const [phoneTab, setPhoneTab] = useState<PhoneSubTab>('news');

  const meta: MvuRealWorldSimMeta = useMemo(() => {
    if (snapshot?.realWorldSim) return snapshot.realWorldSim;
    return createDefaultRealWorldSimMeta(
      undefined,
      storyDateLabel,
      mcName || snapshot?.destiny?.name,
    );
  }, [snapshot?.realWorldSim, snapshot?.destiny?.name, storyDateLabel, mcName]);

  const { engine, player, assets, npcs, phone } = meta;
  const displayName = player.name || mcName || snapshot?.destiny?.name || 'Nhân vật chính';
  const currency = assets.currencyUnit || 'VNĐ';
  const netMonthly = assets.incomeMonthly - assets.expenseFixed;
  const totalNetLiquid = assets.cashBalance + assets.deposit + assets.invest - assets.debt;
  const isPureRealism = /thuần\s*hiện\s*thực/i.test(engine.worldRules);

  const localNews = useMemo(
    () => (phone.news || []).filter((n) => n.scope !== 'world').slice(0, 5),
    [phone.news],
  );
  const worldNews = useMemo(
    () => (phone.news || []).filter((n) => n.scope === 'world').slice(0, 3),
    [phone.news],
  );
  const unreadCount = useMemo(
    () => (phone.messages || []).filter((m) => m.unread).length,
    [phone.messages],
  );

  const handleTriggerAction = (text: string) => {
    if (!onInjectAction) return;
    onInjectAction(text);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hồ Sơ Thế Giới Thực"
      onClick={onClose}
    >
      <div
        className="flex h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#0b1017] text-slate-100 shadow-2xl sm:h-[86dvh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Dossier Header */}
        <div className="shrink-0 border-b border-white/[0.08] bg-[#0f1620] px-4 py-3.5 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-200">
                  <Globe className="h-3 w-3" />
                  Real World Sim
                </span>
                <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                  {engine.writingStyleLabel}
                </span>
                <span
                  className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold ${
                    isPureRealism
                      ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200'
                      : 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                  }`}
                >
                  {isPureRealism ? 'Thuần hiện thực 100%' : 'Bàn tay vàng'}
                </span>
                {engine.r18Enabled && (
                  <span className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                    R18
                  </span>
                )}
                {isLiveStream && (
                  <span className="rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    Đang đồng bộ
                  </span>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1 font-medium text-slate-100">
                  <Clock className="h-3.5 w-3.5 text-sky-400" />
                  {engine.datetime || storyDateLabel || 'Thời gian thực'}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                  {[engine.location, engine.district, engine.city]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng Hồ Sơ Thế Giới Thực"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Compact Cash & Status Strip */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">Tiền mặt khả dụng</div>
              <div className="truncate text-xs font-bold tabular-nums text-emerald-300 sm:text-sm">
                {formatRealWorldSimMoney(assets.cashBalance, currency)}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">Sinh lực · Tinh lực</div>
              <div className="text-xs font-bold tabular-nums text-slate-100 sm:text-sm">
                {player.dynamic.hp}/100 · {player.dynamic.energy}/100
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5">
              <div className="text-[10px] text-slate-400">Áp lực · Tâm trạng</div>
              <div className="truncate text-xs font-semibold text-amber-200 sm:text-sm">
                {player.dynamic.stress}% · {player.dynamic.mood}
              </div>
            </div>
          </div>

          {/* 4-Tab Mobile Navigation */}
          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {(
              [
                { id: 'profile', label: 'Hồ Sơ', icon: UserRound },
                { id: 'assets', label: 'Tài Sản', icon: Wallet },
                { id: 'npcs', label: `NPC (${npcs.length})`, icon: Users },
                {
                  id: 'phone',
                  label: unreadCount > 0 ? `Đ.Thoại (${unreadCount})` : 'Đ.Thoại',
                  icon: Smartphone,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition ${
                    active
                      ? 'border-sky-400/50 bg-sky-500/20 text-sky-100'
                      : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:border-white/15 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {/* TAB 1: HỒ SƠ & BẢNG MÀU */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              {/* Identity Banner */}
              <div className="flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#111924] p-3.5">
                {mcAvatarData ? (
                  <ResolvedAvatarImage
                    src={mcAvatarData}
                    alt={displayName}
                    keyHint={displayName}
                    className="h-14 w-14 shrink-0 rounded-xl border border-white/15 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-lg font-bold text-sky-200">
                    {displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-base font-bold text-white">
                      {displayName}
                    </h3>
                    <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[11px] text-slate-300">
                      {player.gender} · {player.age} tuổi
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-sky-200">
                    <Briefcase className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                    <span className="truncate">{player.profession}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Home className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      {player.lifeStatus} · {player.housing}
                    </span>
                  </div>
                </div>
              </div>

              {/* World Boundary Rule Box */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#111924] px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <Scale className="h-3.5 w-3.5 text-amber-400" />
                  Quy tắc thế giới đang khóa
                </div>
                <p className="mt-1 leading-relaxed text-slate-300">
                  {engine.worldRules}
                </p>
              </div>

              {/* Physiological & Psychological Bars */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#111924] p-3.5">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                    <Activity className="h-3.5 w-3.5 text-emerald-400" />
                    Trạng thái sinh lý & tâm lý
                  </div>
                  <span className="text-xs font-medium text-sky-300">
                    {player.dynamic.mood}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {[
                    {
                      label: 'Sinh lực (HP)',
                      value: player.dynamic.hp,
                      bar: 'bg-emerald-400',
                    },
                    {
                      label: 'Tinh lực (Energy)',
                      value: player.dynamic.energy,
                      bar: 'bg-sky-400',
                    },
                    {
                      label: 'Áp lực (Stress)',
                      value: player.dynamic.stress,
                      bar:
                        player.dynamic.stress >= 70
                          ? 'bg-rose-400'
                          : 'bg-amber-400',
                    },
                    ...(engine.r18Enabled || player.dynamic.lust > 20
                      ? [
                          {
                            label: 'Dục vọng (Lust)',
                            value: player.dynamic.lust,
                            bar: 'bg-pink-400',
                          },
                        ]
                      : []),
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span className="text-slate-300">{item.label}</span>
                        <span className="font-bold tabular-nums text-slate-100">
                          {item.value}/100
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className={`h-full rounded-full transition-all ${item.bar}`}
                          style={{ width: `${Math.max(2, Math.min(100, item.value))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Psychological 3-Tier Color Palette */}
              <div className="rounded-2xl border border-indigo-400/20 bg-[#101725] p-3.5">
                <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-200">
                  <Palette className="h-3.5 w-3.5 text-indigo-400" />
                  Bảng Màu Tâm Lý 3 Tầng & Mâu Thuẫn Nội Tại
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div className="rounded-xl border border-sky-400/20 bg-sky-500/10 p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                      Màu chính · 60–70%
                    </div>
                    <div className="mt-1 text-xs font-semibold text-white">
                      {player.palette.mainColor}
                    </div>
                  </div>
                  <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-violet-300">
                      Màu phụ · Ẩn giấu
                    </div>
                    <div className="mt-1 text-xs font-semibold text-white">
                      {player.palette.subColor}
                    </div>
                  </div>
                  <div className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                      Màu bóng tối · Cực áp
                    </div>
                    <div className="mt-1 text-xs font-semibold text-white">
                      {player.palette.shadowColor}
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs">
                    <span className="text-[10px] font-bold uppercase text-emerald-300">
                      Dục vọng cốt lõi
                    </span>
                    <div className="mt-0.5 text-slate-200">{player.palette.desire}</div>
                  </div>
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs">
                    <span className="text-[10px] font-bold uppercase text-amber-300">
                      Nỗi sợ cốt lõi
                    </span>
                    <div className="mt-0.5 text-slate-200">{player.palette.fear}</div>
                  </div>
                </div>
                {player.palette.coreContradiction && (
                  <div className="mt-2 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-100">
                    <span className="font-semibold text-indigo-300">Mâu thuẫn nội tại: </span>
                    {player.palette.coreContradiction}
                  </div>
                )}
              </div>

              {/* 6-Axis Attributes (1-20) */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#111924] p-3.5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    6 Chỉ số cơ thể & năng lực (Thang 1–20)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Người trưởng thành trung bình: 9–11
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {ATTR_META.map((a) => {
                    const val = player.attributes[a.key];
                    return (
                      <div
                        key={a.key}
                        className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-300">
                            {a.code} · {a.label}
                          </span>
                          <span className="text-sm font-extrabold tabular-nums text-white">
                            {val}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className={`h-full rounded-full ${a.accent}`}
                            style={{ width: `${Math.min(100, (val / 20) * 100)}%` }}
                          />
                        </div>
                        <div className="mt-1 text-[10px] text-slate-400">
                          {getAttrTierLabel(val)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Skills (0-5) & Inventory */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.08] bg-[#111924] p-3.5">
                  <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                    <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                    Kỹ năng đời thực (Cấp 0–5)
                  </div>
                  {player.skills.length === 0 ? (
                    <p className="text-xs text-slate-500">Chưa ghi nhận kỹ năng nổi bật.</p>
                  ) : (
                    <div className="space-y-2">
                      {player.skills.map((sk) => (
                        <div
                          key={sk.name}
                          className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-2.5 py-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-100">
                              {sk.name}
                            </span>
                            <span className="shrink-0 text-[10px] font-bold text-sky-300">
                              Lv.{sk.level} · {getSkillLevelLabel(sk.level)}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((dot) => (
                              <span
                                key={dot}
                                className={`h-1.5 flex-1 rounded-full ${
                                  dot <= sk.level ? 'bg-sky-400' : 'bg-white/[0.08]'
                                }`}
                              />
                            ))}
                          </div>
                          {sk.note && (
                            <div className="mt-1 text-[11px] text-slate-400">{sk.note}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#111924] p-3.5">
                  <div>
                    <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                      Đặc điểm & Ấn tượng
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {player.traits.length > 0 ? (
                        player.traits.map((t) => (
                          <span
                            key={t}
                            className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200"
                          >
                            {t}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500">Chưa có đặc điểm riêng.</span>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-white/[0.07] pt-3">
                    <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                      Hành trang mang theo ({player.inventory.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {player.inventory.length > 0 ? (
                        player.inventory.map((item) => (
                          <span
                            key={item}
                            className="rounded-lg border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-100"
                          >
                            {item}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500">Chưa có vật dụng mang theo.</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TÀI SẢN & DÒNG TIỀN */}
          {activeTab === 'assets' && (
            <div className="space-y-4">
              {/* Primary Cash & Net Worth Hero */}
              <div className="rounded-2xl border border-emerald-400/25 bg-[#0e1a1b] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      Tiền mặt khả dụng (Đồng nguồn)
                    </div>
                    <div className="mt-1 text-2xl font-extrabold tabular-nums text-white">
                      {formatRealWorldSimMoney(assets.cashBalance, currency)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-400">Tổng tài sản ròng thanh khoản</div>
                    <div
                      className={`mt-0.5 text-sm font-bold tabular-nums ${
                        totalNetLiquid >= 0 ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {formatRealWorldSimMoney(totalNetLiquid, currency)}
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-white/[0.07] bg-black/25 p-2.5">
                    <div className="flex items-center gap-1 text-[10px] text-slate-400">
                      <PiggyBank className="h-3 w-3 text-sky-400" />
                      Tiết kiệm
                    </div>
                    <div className="mt-1 truncate text-xs font-bold tabular-nums text-sky-200 sm:text-sm">
                      {formatRealWorldSimMoney(assets.deposit, currency)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/[0.07] bg-black/25 p-2.5">
                    <div className="flex items-center gap-1 text-[10px] text-slate-400">
                      <TrendingUp className="h-3 w-3 text-emerald-400" />
                      Đầu tư
                    </div>
                    <div className="mt-1 truncate text-xs font-bold tabular-nums text-emerald-200 sm:text-sm">
                      {formatRealWorldSimMoney(assets.invest, currency)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/[0.07] bg-black/25 p-2.5">
                    <div className="flex items-center gap-1 text-[10px] text-slate-400">
                      <CreditCard className="h-3 w-3 text-rose-400" />
                      Khoản nợ
                    </div>
                    <div className="mt-1 truncate text-xs font-bold tabular-nums text-rose-300 sm:text-sm">
                      {formatRealWorldSimMoney(assets.debt, currency)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Monthly Cashflow */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/[0.08] bg-[#111924] p-3">
                  <div className="text-[11px] text-slate-400">Thu nhập tháng dự kiến</div>
                  <div className="mt-1 text-sm font-bold tabular-nums text-emerald-300">
                    +{formatRealWorldSimMoney(assets.incomeMonthly, currency)}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/[0.08] bg-[#111924] p-3">
                  <div className="text-[11px] text-slate-400">Chi phí cố định hàng tháng</div>
                  <div className="mt-1 text-sm font-bold tabular-nums text-rose-300">
                    -{formatRealWorldSimMoney(assets.expenseFixed, currency)}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/[0.08] bg-[#111924] p-3">
                  <div className="text-[11px] text-slate-400">Dòng tiền ròng / tháng</div>
                  <div
                    className={`mt-1 text-sm font-bold tabular-nums ${
                      netMonthly >= 0 ? 'text-sky-300' : 'text-amber-300'
                    }`}
                  >
                    {netMonthly >= 0 ? '+' : ''}
                    {formatRealWorldSimMoney(netMonthly, currency)}
                  </div>
                </div>
              </div>

              {/* Real Estate & Vehicle */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="flex items-start gap-2.5 rounded-2xl border border-white/[0.08] bg-[#111924] p-3">
                  <Home className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-400">
                      Nơi ở / Bất động sản
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-slate-100">
                      {assets.house || player.housing || 'Chưa cập nhật'}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-2xl border border-white/[0.08] bg-[#111924] p-3">
                  <Car className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-400">
                      Phương tiện đi lại
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-slate-100">
                      {assets.car || 'Phương tiện công cộng'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Transactions Log */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#111924] p-3.5">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Nhật ký thu chi gần đây ({assets.transactions.length})
                  </div>
                  {onInjectAction && (
                    <button
                      type="button"
                      onClick={() =>
                        handleTriggerAction(
                          'Kiểm tra lại ứng dụng ngân hàng, rà soát các khoản thu chi và lên kế hoạch tài chính cho tuần này.',
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25"
                    >
                      <Send className="h-3 w-3" />
                      Soát sổ sách
                    </button>
                  )}
                </div>
                {assets.transactions.length === 0 ? (
                  <p className="text-xs text-slate-500">Chưa có giao dịch thu chi nào được ghi lại.</p>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {assets.transactions.map((tx) => {
                      const isIncome = tx.amount >= 0;
                      return (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-medium text-slate-100">
                              {tx.label}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-[10px] text-slate-400">
                              {tx.date && <span>{tx.date}</span>}
                              {tx.category && (
                                <span className="rounded bg-white/[0.05] px-1.5 py-0.5">
                                  {tx.category}
                                </span>
                              )}
                            </div>
                          </div>
                          <div
                            className={`inline-flex shrink-0 items-center gap-1 text-xs font-bold tabular-nums ${
                              isIncome ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {isIncome ? (
                              <TrendingUp className="h-3 w-3" />
                            ) : (
                              <TrendingDown className="h-3 w-3" />
                            )}
                            {isIncome ? '+' : ''}
                            {formatRealWorldSimMoney(tx.amount, currency)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: MẠNG LƯỚI NPC ĐỘC LẬP */}
          {activeTab === 'npcs' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-[11px] leading-relaxed text-slate-400">
                Mỗi NPC có lịch trình, công việc và cuộc sống độc lập. Chỉ những người đã tương tác sâu mới có hồ sơ tại đây (ngưỡng chủ động: Thiện cảm &gt; 35 hẹn gặp · Tin tưởng &gt; 50 tâm sự sâu · Hấp dẫn &gt; 45 &amp; Thiện cảm &gt; 40 tạo không gian riêng).
              </div>

              {npcs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-[#111924] p-6 text-center">
                  <Users className="mx-auto h-7 w-7 text-slate-500" />
                  <div className="mt-2 text-sm font-semibold text-slate-200">
                    Chưa có hồ sơ NPC gắn kết
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Người qua đường chỉ là ấn tượng thoáng qua. Chủ động bắt chuyện hoặc tương tác sâu trong chính văn để mở khóa hồ sơ &amp; lịch trình riêng của họ.
                  </p>
                </div>
              ) : (
                npcs.map((npc) => (
                  <div
                    key={npc.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#111924] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-white">{npc.name}</h4>
                          <span className="rounded-md border border-sky-400/25 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
                            {npc.relationType}
                          </span>
                          {(npc.gender || npc.ageRange) && (
                            <span className="text-[11px] text-slate-400">
                              {[npc.gender, npc.ageRange].filter(Boolean).join(' · ')}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-slate-300">
                          Ấn tượng công khai:{' '}
                          <span className="font-medium text-slate-100">
                            {npc.statusImpression}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Independent Schedule Banner */}
                    <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2 text-xs">
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          Lịch trình hiện tại
                        </span>
                        <div className="mt-0.5 text-slate-200">{npc.currentActivity}</div>
                      </div>
                    </div>

                    {/* 3 Relationship Dimensions */}
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Heart className="h-3 w-3 text-rose-400" />
                            Thiện cảm
                          </span>
                          <span className="font-bold tabular-nums text-rose-200">
                            {npc.affection}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className="h-full rounded-full bg-rose-400"
                            style={{
                              width: `${Math.max(4, Math.min(100, (npc.affection + 100) / 2))}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Shield className="h-3 w-3 text-sky-400" />
                            Tin tưởng
                          </span>
                          <span className="font-bold tabular-nums text-sky-200">
                            {npc.trust}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className="h-full rounded-full bg-sky-400"
                            style={{
                              width: `${Math.max(4, Math.min(100, (npc.trust + 100) / 2))}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Sparkles className="h-3 w-3 text-pink-400" />
                            Hấp dẫn
                          </span>
                          <span className="font-bold tabular-nums text-pink-200">
                            {npc.attraction}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className="h-full rounded-full bg-pink-400"
                            style={{
                              width: `${Math.max(4, Math.min(100, npc.attraction))}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {onInjectAction && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleTriggerAction(
                              `Mở điện thoại nhắn tin hỏi thăm ${npc.name} xem giờ này họ có tiện nói chuyện không.`,
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-sky-400/40 hover:bg-sky-500/15 hover:text-sky-100"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Nhắn tin
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleTriggerAction(
                              `Chủ động gợi ý hẹn gặp ${npc.name} đi ăn hoặc uống cà phê vào khung giờ rảnh sắp tới.`,
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-emerald-400/40 hover:bg-emerald-500/15 hover:text-emerald-100"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Hẹn gặp
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 4: ĐIỆN THOẠI NHỎ */}
          {activeTab === 'phone' && (
            <div className="space-y-3.5">
              {/* Phone Sub-Tabs */}
              <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/[0.08] bg-[#111924] p-1">
                {(
                  [
                    {
                      id: 'messages',
                      label: `Tin nhắn (${phone.messages.length})`,
                      icon: MessageCircle,
                    },
                    {
                      id: 'moments',
                      label: `Khoảnh khắc (${phone.moments.length})`,
                      icon: Sparkles,
                    },
                    {
                      id: 'news',
                      label: `Bảng tin (${localNews.length}+${worldNews.length})`,
                      icon: Newspaper,
                    },
                  ] as const
                ).map((sub) => {
                  const Icon = sub.icon;
                  const active = phoneTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setPhoneTab(sub.id)}
                      className={`flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition ${
                        active
                          ? 'bg-sky-500/20 text-sky-100'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{sub.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Phone -> Messages */}
              {phoneTab === 'messages' && (
                <div className="space-y-2.5">
                  {phone.messages.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-[#111924] p-6 text-center text-xs text-slate-400">
                      Hộp thư chưa có tin nhắn mới.
                    </div>
                  ) : (
                    phone.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className="rounded-2xl border border-white/[0.08] bg-[#111924] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {msg.unread && (
                              <span className="h-2 w-2 rounded-full bg-sky-400" />
                            )}
                            <span className="text-xs font-bold text-white">
                              {msg.sender}
                            </span>
                            {msg.channel && (
                              <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-slate-400">
                                {msg.channel}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] tabular-nums text-slate-400">
                            {msg.time}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                          {msg.content}
                        </p>
                        {onInjectAction && (
                          <div className="mt-2 flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                handleTriggerAction(
                                  `Mở tin nhắn của ${msg.sender} và soạn tin phản hồi lại nội dung vừa nhận.`,
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-sky-400/25 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/20"
                            >
                              <Send className="h-3 w-3" />
                              Trả lời
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Phone -> Moments */}
              {phoneTab === 'moments' && (
                <div className="space-y-2.5">
                  {phone.moments.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-[#111924] p-6 text-center text-xs text-slate-400">
                      Chưa có bài đăng mới từ bạn bè hoặc vòng tròn quen biết.
                    </div>
                  ) : (
                    phone.moments.map((mom) => (
                      <div
                        key={mom.id}
                        className="rounded-2xl border border-white/[0.08] bg-[#111924] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">
                              {mom.author}
                            </span>
                            {mom.platform && (
                              <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-slate-400">
                                {mom.platform}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400">{mom.time}</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                          {mom.content}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                          {typeof mom.likes === 'number' && (
                            <span className="inline-flex items-center gap-1 text-rose-300">
                              <Heart className="h-3 w-3" />
                              {mom.likes}
                            </span>
                          )}
                          {mom.commentHint && (
                            <span className="truncate text-slate-400">
                              💬 {mom.commentHint}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Phone -> News (5 Local + 3 World) */}
              {phoneTab === 'news' && (
                <div className="space-y-4">
                  {/* Local News (max 5) */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Tin địa phương · {engine.city} ({localNews.length}/5)
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Sương mù thông tin (Cấp 1–8)
                      </span>
                    </div>
                    <div className="space-y-2">
                      {localNews.length === 0 ? (
                        <div className="rounded-xl border border-white/[0.06] bg-[#111924] p-3 text-xs text-slate-500">
                          Chưa có bản tin địa phương mới.
                        </div>
                      ) : (
                        localNews.map((item) => {
                          const rel =
                            RELIABILITY_LABELS[item.reliabilityLevel ?? 3] ||
                            RELIABILITY_LABELS[3];
                          return (
                            <div
                              key={item.id}
                              className="rounded-xl border border-white/[0.08] bg-[#111924] p-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span
                                  className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${rel.cls}`}
                                >
                                  {rel.label}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {[item.source, item.time].filter(Boolean).join(' · ')}
                                </span>
                              </div>
                              <div className="mt-1.5 text-xs font-semibold leading-snug text-white">
                                {item.headline}
                              </div>
                              {item.summary && (
                                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                                  {item.summary}
                                </p>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* World News (max 3) */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                        Tin thế giới & Thể thao / Tài chính ({worldNews.length}/3)
                      </span>
                    </div>
                    <div className="space-y-2">
                      {worldNews.length === 0 ? (
                        <div className="rounded-xl border border-white/[0.06] bg-[#111924] p-3 text-xs text-slate-500">
                          Chưa có bản tin quốc tế mới.
                        </div>
                      ) : (
                        worldNews.map((item) => {
                          const rel =
                            RELIABILITY_LABELS[item.reliabilityLevel ?? 3] ||
                            RELIABILITY_LABELS[3];
                          return (
                            <div
                              key={item.id}
                              className="rounded-xl border border-sky-400/15 bg-[#101926] p-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span
                                  className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${rel.cls}`}
                                >
                                  {rel.label}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {[item.source, item.time].filter(Boolean).join(' · ')}
                                </span>
                              </div>
                              <div className="mt-1.5 text-xs font-semibold leading-snug text-white">
                                {item.headline}
                              </div>
                              {item.summary && (
                                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                                  {item.summary}
                                </p>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Sync Indicator */}
        {(typeof currentPageIndex === 'number' ||
          typeof sourcePageIndex === 'number') && (
          <div className="shrink-0 flex items-center justify-between border-t border-white/[0.07] bg-[#0f1620] px-4 py-2 text-[11px] text-slate-400">
            <span>
              Đồng bộ 1-1 từ chính văn · Trang {(sourcePageIndex ?? currentPageIndex ?? 0) + 1}
            </span>
            <span>{engine.country} · {engine.era}</span>
          </div>
        )}
      </div>
    </div>
  );
}

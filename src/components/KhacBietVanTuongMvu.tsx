import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CalendarClock,
  MapPin,
  MessageSquare,
  Newspaper,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { MvuKhacBietVanTuongMeta, MvuSnapshot } from '../types/ark';
import {
  convertLegacyDifferentLifeToKhacBietMeta,
  createDefaultKhacBietVanTuongMeta,
  formatKhacBietMoney,
} from '../utils/khacBietVanTuongHelper';

interface KhacBietVanTuongMvuProps {
  snapshot: MvuSnapshot | null;
  mcName?: string;
  pageLabel?: string;
  onClose: () => void;
}

type TabId = 'life' | 'economy' | 'social' | 'comms';

const LIFE_STAGES_RAIL = [
  { key: 'tiểu học', label: 'Tiểu học' },
  { key: 'thpt', label: 'THCS / THPT' },
  { key: 'đại học', label: 'Đại học / Du học' },
  { key: 'thạc sĩ', label: 'Thạc sĩ' },
  { key: 'sự nghiệp', label: 'Sự nghiệp' },
  { key: 'trung niên', label: 'Trung niên' },
] as const;

function resolveStageIndex(stageLabel: string, age: number): number {
  const s = (stageLabel || '').toLowerCase();
  if (/ấu thơ|tiểu học/.test(s) || age <= 11) return 0;
  if (/thcs|thpt|cấp ba|trung học/.test(s) || (age >= 12 && age <= 17)) return 1;
  if (/thạc sĩ|sau đại học|nghiên cứu sinh/.test(s)) return 3;
  if (/đại học|du học|sinh viên/.test(s)) return 2;
  if (/trung niên|nghỉ hưu|lão niên/.test(s) || age >= 42) return 5;
  if (/công sở|đi làm|tự do|khởi nghiệp|giải trí|sáng tạo|sự nghiệp/.test(s)) return 4;
  return age >= 23 ? 4 : 2;
}

function scopeLabel(scope?: string): string {
  if (scope === 'national') return 'Quốc gia';
  if (scope === 'global') return 'Quốc tế';
  if (scope === 'industry') return 'Ngành nghề';
  return 'Địa phương';
}

function scheduleStatusLabel(status?: string): string {
  if (status === 'done') return 'Đã xong';
  if (status === 'missed') return 'Đã lỡ';
  if (status === 'ongoing') return 'Đang diễn ra';
  return 'Sắp tới';
}

export const KhacBietVanTuongMvu: React.FC<KhacBietVanTuongMvuProps> = ({
  snapshot,
  mcName,
  pageLabel,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('life');

  const meta: MvuKhacBietVanTuongMeta = useMemo(() => {
    if (snapshot?.khacBietVanTuong) return snapshot.khacBietVanTuong;
    if (snapshot?.differentLife) {
      return convertLegacyDifferentLifeToKhacBietMeta(snapshot.differentLife);
    }
    return createDefaultKhacBietVanTuongMeta(undefined, undefined, mcName);
  }, [snapshot, mcName]);

  const { world, player, economy, social } = meta;
  const currency = economy.currency || 'VNĐ';
  const netWorth = Math.round(economy.cash + economy.deposit - economy.debt);
  const monthlyNet = Math.round(economy.incomeMonthly - economy.expenseFixed);
  const stageIdx = resolveStageIndex(world.stage, player.age);

  const tabs: Array<{ id: TabId; label: string; shortLabel: string; icon: React.ReactNode }> = [
    {
      id: 'life',
      label: 'Nhân Sinh & Giai Đoạn',
      shortLabel: 'Nhân Sinh',
      icon: <User className="h-4 w-4" />,
    },
    {
      id: 'economy',
      label: 'Tài Sản & Thu Chi',
      shortLabel: 'Tài Chính',
      icon: <Wallet className="h-4 w-4" />,
    },
    {
      id: 'social',
      label: 'Quan Hệ & Lịch Trình',
      shortLabel: 'Quan Hệ',
      icon: <Users className="h-4 w-4" />,
    },
    {
      id: 'comms',
      label: 'Liên Lạc & Xã Hội',
      shortLabel: 'Xã Hội',
      icon: <MessageSquare className="h-4 w-4" />,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-white/[0.08] bg-[#111419] text-[#f3f4f6] shadow-2xl sm:max-h-[86vh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <header className="shrink-0 border-b border-white/[0.08] bg-[#151921] px-4 py-3.5 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium tracking-wider text-emerald-400 uppercase">
                <span>Khác Biệt × Vạn Tượng</span>
                {pageLabel && (
                  <>
                    <span className="text-white/25">·</span>
                    <span className="text-slate-400">{pageLabel}</span>
                  </>
                )}
              </div>
              <h2 className="mt-1 truncate text-lg font-semibold tracking-tight text-white sm:text-xl">
                {player.name || mcName || 'Nhân vật chính'}
                <span className="ml-2 text-sm font-normal text-slate-400 tabular-nums">
                  {player.age} tuổi
                </span>
              </h2>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                <span>{world.datetime}</span>
                <span className="text-white/20">·</span>
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                  {world.location}
                  {world.city && !world.location.includes(world.city)
                    ? ` · ${world.city}`
                    : ''}
                </span>
                {world.weather && (
                  <>
                    <span className="text-white/20">·</span>
                    <span>{world.weather}</span>
                  </>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hồ sơ đời sống"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Tab Bar */}
        <nav
          aria-label="Mục hồ sơ đời sống"
          className="grid shrink-0 grid-cols-4 border-b border-white/[0.08] bg-[#13171e]"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex min-h-[46px] flex-col items-center justify-center gap-1 px-2 py-2 text-center transition-colors sm:flex-row sm:gap-2 ${
                  active
                    ? 'text-emerald-300'
                    : 'text-slate-400 hover:bg-white/[0.03] hover:text-slate-200'
                }`}
              >
                {tab.icon}
                <span className="text-[11px] font-medium sm:hidden">{tab.shortLabel}</span>
                <span className="hidden text-xs font-medium sm:inline">{tab.label}</span>
                {active && (
                  <span className="absolute inset-x-3 bottom-0 h-0.5 bg-emerald-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {activeTab === 'life' && (
            <div className="space-y-5">
              {/* Stage Rail */}
              <section className="rounded-xl border border-white/[0.08] bg-[#161b23] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                      Giai đoạn hiện tại
                    </div>
                    <div className="mt-0.5 text-base font-semibold text-white">
                      {world.stage}
                    </div>
                  </div>
                  <div className="text-xs text-slate-400">
                    {world.era} · {world.worldMod || 'Thuần hiện thực'}
                  </div>
                </div>

                <div className="mt-3.5 grid grid-cols-3 gap-x-2 gap-y-2 border-t border-white/[0.06] pt-3 sm:grid-cols-6">
                  {LIFE_STAGES_RAIL.map((st, idx) => {
                    const isCurrent = idx === stageIdx;
                    const isPast = idx < stageIdx;
                    return (
                      <div
                        key={st.key}
                        className={`text-xs ${
                          isCurrent
                            ? 'font-semibold text-emerald-300'
                            : isPast
                              ? 'text-slate-300'
                              : 'text-slate-500'
                        }`}
                      >
                        <div className="truncate">{st.label}</div>
                        <div
                          className={`mt-1.5 h-1 rounded-full ${
                            isCurrent
                              ? 'bg-emerald-400'
                              : isPast
                                ? 'bg-slate-600'
                                : 'bg-white/[0.07]'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Core Profile Ledger */}
              <section className="rounded-xl border border-white/[0.08] bg-[#161b23]">
                <div className="divide-y divide-white/[0.06] px-4">
                  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                    <div className="text-xs text-slate-400">Thân phận &amp; Nghề nghiệp</div>
                    <div className="text-sm text-slate-100 sm:col-span-2">
                      {player.identity}
                      {player.occupation && player.occupation !== player.identity
                        ? ` · ${player.occupation}`
                        : ''}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                    <div className="text-xs text-slate-400">Học vấn &amp; Quá trình</div>
                    <div className="text-sm text-slate-100 sm:col-span-2">
                      {player.education || 'Đang cập nhật'}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                    <div className="text-xs text-slate-400">Chỗ ở &amp; Gia đình</div>
                    <div className="text-sm text-slate-100 sm:col-span-2">
                      {player.housing}
                      {player.familyBg ? (
                        <span className="text-slate-400"> · {player.familyBg}</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                    <div className="text-xs text-slate-400">Thể trạng &amp; Tinh lực</div>
                    <div className="text-sm text-slate-100 sm:col-span-2">
                      {player.health}
                      {player.energy ? ` · ${player.energy}` : ''}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                    <div className="text-xs text-slate-400">Thông tin nền</div>
                    <div className="text-sm text-slate-300 tabular-nums sm:col-span-2">
                      {player.gender} · Sinh {player.birthDate} · {world.city}, {world.country}
                      {world.lifePace ? ` · ${world.lifePace}` : ''}
                    </div>
                  </div>
                </div>
              </section>

              {/* Habits, Skills, Traits (Zero-pill clean list) */}
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.08] bg-[#161b23] p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-medium tracking-wider text-slate-400 uppercase">
                    <Briefcase className="h-3.5 w-3.5" />
                    Kỹ năng &amp; Thói quen
                  </h3>
                  <div className="mt-3 space-y-2.5 text-sm">
                    <div>
                      <div className="text-xs text-slate-400">Kỹ năng</div>
                      <p className="mt-0.5 leading-relaxed text-slate-200">
                        {player.skills.length > 0 ? player.skills.join(' · ') : 'Chưa ghi nhận'}
                      </p>
                    </div>
                    <div className="border-t border-white/[0.06] pt-2.5">
                      <div className="text-xs text-slate-400">Thói quen sinh hoạt</div>
                      <p className="mt-0.5 leading-relaxed text-slate-200">
                        {player.habits.length > 0 ? player.habits.join(' · ') : 'Chưa ghi nhận'}
                      </p>
                    </div>
                    {player.traits.length > 0 && (
                      <div className="border-t border-white/[0.06] pt-2.5">
                        <div className="text-xs text-slate-400">Nét tính cách</div>
                        <p className="mt-0.5 leading-relaxed text-slate-300">
                          {player.traits.join(' · ')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#161b23] p-4">
                  <h3 className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                    Cột mốc cuộc đời
                  </h3>
                  {player.milestones.length > 0 ? (
                    <ul className="mt-3 divide-y divide-white/[0.06] text-sm text-slate-200">
                      {player.milestones.map((m, idx) => (
                        <li key={`${m}_${idx}`} className="py-2 first:pt-0 last:pb-0">
                          {m}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">
                      Các dấu mốc đáng nhớ trong hành trình sống sẽ tự động được ghi lại tại đây.
                    </p>
                  )}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'economy' && (
            <div className="space-y-5">
              {/* Net Worth Hero */}
              <section className="rounded-xl border border-white/[0.08] bg-[#161b23] p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                      Tài sản ròng khả dụng
                    </div>
                    <div className="mt-1 text-2xl font-semibold tracking-tight text-white tabular-nums sm:text-3xl">
                      {formatKhacBietMoney(netWorth, currency)}
                    </div>
                  </div>
                  <div className="text-right text-xs tabular-nums">
                    <div className="text-slate-400">Dòng tiền tháng</div>
                    <div
                      className={`mt-0.5 font-medium ${
                        monthlyNet >= 0 ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {monthlyNet >= 0 ? '+' : ''}
                      {formatKhacBietMoney(monthlyNet, currency)} / tháng
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-4 sm:grid-cols-4">
                  <div>
                    <div className="text-xs text-slate-400">Tiền mặt</div>
                    <div className="mt-0.5 text-sm font-semibold text-slate-100 tabular-nums">
                      {formatKhacBietMoney(economy.cash, currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Tiết kiệm</div>
                    <div className="mt-0.5 text-sm font-semibold text-slate-100 tabular-nums">
                      {formatKhacBietMoney(economy.deposit, currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Thu / Chi cố định</div>
                    <div className="mt-0.5 text-sm font-medium text-slate-200 tabular-nums">
                      +{formatKhacBietMoney(economy.incomeMonthly, currency)}
                      <span className="text-slate-500"> / </span>-
                      {formatKhacBietMoney(economy.expenseFixed, currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Nợ hiện tại</div>
                    <div
                      className={`mt-0.5 text-sm font-semibold tabular-nums ${
                        economy.debt > 0 ? 'text-amber-300' : 'text-slate-300'
                      }`}
                    >
                      {formatKhacBietMoney(economy.debt, currency)}
                    </div>
                  </div>
                </div>
              </section>

              {/* Assets & Inventory */}
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.08] bg-[#161b23] p-4">
                  <h3 className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                    Tài sản &amp; Chỗ ở
                  </h3>
                  {economy.assets.length > 0 ? (
                    <ul className="mt-3 divide-y divide-white/[0.06] text-sm text-slate-200">
                      {economy.assets.map((asset, idx) => (
                        <li key={`${asset}_${idx}`} className="py-2 first:pt-0 last:pb-0">
                          {asset}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">Chưa có tài sản lớn.</p>
                  )}
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#161b23] p-4">
                  <h3 className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                    Đồ vật mang theo
                  </h3>
                  {economy.inventory.length > 0 ? (
                    <p className="mt-3 text-sm leading-relaxed text-slate-200">
                      {economy.inventory.join(' · ')}
                    </p>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">Chưa ghi nhận vật dụng.</p>
                  )}
                </div>
              </section>

              {/* Transactions */}
              <section className="rounded-xl border border-white/[0.08] bg-[#161b23] p-4">
                <h3 className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                  Sổ ghi chép thu chi gần đây
                </h3>
                {economy.transactions.length > 0 ? (
                  <div className="mt-3 divide-y divide-white/[0.06]">
                    {economy.transactions.map((tx, idx) => (
                      <div
                        key={`${tx.date}_${tx.title}_${idx}`}
                        className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm text-slate-100">{tx.title}</div>
                          <div className="text-xs text-slate-400 tabular-nums">
                            {tx.date}
                            {tx.category ? ` · ${tx.category}` : ''}
                          </div>
                        </div>
                        <div
                          className={`shrink-0 text-sm font-medium tabular-nums ${
                            tx.amount >= 0 ? 'text-emerald-300' : 'text-slate-200'
                          }`}
                        >
                          {tx.amount >= 0 ? '+' : ''}
                          {formatKhacBietMoney(tx.amount, currency)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    Chưa có giao dịch mới phát sinh trong nhật ký tài chính.
                  </p>
                )}
              </section>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="space-y-5">
              {/* NPCs */}
              <section className="rounded-xl border border-white/[0.08] bg-[#161b23] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                    Mạng lưới nhân vật độc lập
                  </h3>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {social.npcs.length} người
                  </span>
                </div>

                {social.npcs.length > 0 ? (
                  <div className="mt-3 divide-y divide-white/[0.06]">
                    {social.npcs.map((npc) => (
                      <div key={npc.id || npc.name} className="py-3 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="text-sm font-semibold text-white">
                            {npc.name}
                            {npc.age ? (
                              <span className="ml-1.5 text-xs font-normal text-slate-400 tabular-nums">
                                {npc.age} tuổi
                              </span>
                            ) : null}
                          </div>
                          <div className="text-xs text-emerald-300/90">
                            {npc.relation} · {npc.contactStatus}
                          </div>
                        </div>
                        <div className="mt-1 text-xs text-slate-400">{npc.occupation}</div>
                        <p className="mt-1 text-sm leading-relaxed text-slate-200">
                          {npc.currentLife}
                        </p>
                        {npc.trustOrNote && (
                          <p className="mt-1 text-xs text-slate-400">{npc.trustOrNote}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    Các mối quan hệ gia đình, bạn bè và đồng nghiệp sẽ tự hiện ra khi nhân vật gặp gỡ.
                  </p>
                )}
              </section>

              {/* Schedule */}
              <section className="rounded-xl border border-white/[0.08] bg-[#161b23] p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-medium tracking-wider text-slate-400 uppercase">
                  <CalendarClock className="h-3.5 w-3.5" />
                  Lịch trình &amp; Cuộc hẹn
                </h3>
                {social.schedule.length > 0 ? (
                  <div className="mt-3 divide-y divide-white/[0.06]">
                    {social.schedule.map((item, idx) => (
                      <div
                        key={`${item.time}_${item.title}_${idx}`}
                        className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <div className="text-sm text-slate-100">{item.title}</div>
                          <div className="mt-0.5 text-xs text-slate-400 tabular-nums">
                            {item.time || 'Chưa ấn định giờ'}
                            {item.location ? ` · ${item.location}` : ''}
                          </div>
                        </div>
                        <span className="shrink-0 text-xs text-slate-400">
                          {scheduleStatusLabel(item.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    Chưa có lịch hẹn hay mốc việc cụ thể trong thời gian tới.
                  </p>
                )}
              </section>
            </div>
          )}

          {activeTab === 'comms' && (
            <div className="space-y-5">
              {/* Messages */}
              <section className="rounded-xl border border-white/[0.08] bg-[#161b23] p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-medium tracking-wider text-slate-400 uppercase">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Tin nhắn &amp; Liên lạc
                </h3>
                {social.messages.length > 0 ? (
                  <div className="mt-3 divide-y divide-white/[0.06]">
                    {social.messages.map((msg, idx) => (
                      <div
                        key={`${msg.sender}_${msg.time}_${idx}`}
                        className="py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="text-sm font-medium text-white">
                            {msg.sender}
                            {msg.channel ? (
                              <span className="ml-1.5 text-xs font-normal text-slate-400">
                                · {msg.channel}
                              </span>
                            ) : null}
                          </div>
                          <div className="text-xs text-slate-400 tabular-nums">
                            {msg.time}
                            {msg.unread ? (
                              <span className="ml-1.5 font-medium text-emerald-300">· Chưa đọc</span>
                            ) : null}
                          </div>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-slate-300">
                          {msg.preview}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">Hộp thư và tin nhắn hiện đang yên ắng.</p>
                )}
              </section>

              {/* News & Social Trends */}
              <section className="rounded-xl border border-white/[0.08] bg-[#161b23] p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-medium tracking-wider text-slate-400 uppercase">
                  <Newspaper className="h-3.5 w-3.5" />
                  Biến chuyển khu vực &amp; Thời đại
                </h3>
                {social.news.length > 0 ? (
                  <div className="mt-3 divide-y divide-white/[0.06]">
                    {social.news.map((item, idx) => (
                      <div
                        key={`${item.headline}_${idx}`}
                        className="py-3 first:pt-0 last:pb-0"
                      >
                        <div className="text-xs text-slate-400 tabular-nums">
                          {scopeLabel(item.scope)}
                          {item.date ? ` · ${item.date}` : ''}
                        </div>
                        <div className="mt-0.5 text-sm font-medium text-slate-100">
                          {item.headline}
                        </div>
                        {item.detail && (
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">
                            {item.detail}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    Chưa có tin tức thời sự đáng chú ý quanh khu vực hiện tại.
                  </p>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

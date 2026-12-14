import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Flame,
  Handshake,
  Megaphone,
  Mic,
  Search,
  Sparkles,
  Swords,
  TrendingUp,
  Zap,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizBeefItem,
  ShowbizPhoneState,
} from '../types/ark';
import {
  buildBeefStoryBridgePrompt,
  computeActiveBeefFameMultiplier,
  escalateShowbizBeef,
  startShowbizBeef,
} from '../utils/showbizBeefEngine';
import { formatCompactMediaCount } from '../utils/showbizMediaEngine';
import { SHOWBIZ_MUSIC_GENRES } from '../utils/showbizMusicGenres';
import { SHOWBIZ_NPC_DIRECTORY } from '../utils/showbizNpcDirectory';
import { getShowbizMcProfile } from '../utils/showbizPhone';

interface ShowbizBeefAppProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  onUpdatePhone: (updater: (prev: ShowbizPhoneState) => ShowbizPhoneState) => void;
  onBridgeToStory: (
    prompt: string,
    options?: { autoSend?: boolean },
  ) => void;
  onOpenThreads?: () => void;
  onShowBanner?: (message: string, tone?: 'info' | 'err') => void;
}

const BEEF_STATUS_META: Record<
  ShowbizBeefItem['status'],
  { label: string; cls: string }
> = {
  brewing: {
    label: 'Đang âm ỉ',
    cls: 'bg-amber-500/20 text-amber-200 ring-amber-400/35',
  },
  escalating: {
    label: 'Leo thang',
    cls: 'bg-orange-500/22 text-orange-100 ring-orange-400/40',
  },
  viral_peak: {
    label: 'Đỉnh bão Viral',
    cls: 'bg-rose-500/25 text-rose-100 ring-rose-400/45',
  },
  truce: {
    label: 'Đã hạ nhiệt',
    cls: 'bg-emerald-500/18 text-emerald-200 ring-emerald-400/35',
  },
  ended: {
    label: 'Đã kết thúc',
    cls: 'bg-slate-500/20 text-slate-300 ring-slate-400/30',
  },
};

const DISS_GENRE_QUICK = SHOWBIZ_MUSIC_GENRES.filter((g) =>
  ['west_coast', 'rage', 'trap', 'drill', 'cloudrap', 'jersey_club', 'rock_punk'].includes(
    g.id,
  ),
);

export const ShowbizBeefApp: React.FC<ShowbizBeefAppProps> = React.memo(
  ({
    state,
    phone,
    onUpdatePhone,
    onBridgeToStory,
    onOpenThreads,
    onShowBanner,
  }) => {
    const mc = useMemo(() => getShowbizMcProfile(state), [state]);
    const mcName = mc.name || 'Wavy';

    const [targetSearch, setTargetSearch] = useState('');
    const [targetName, setTargetName] = useState('');
    const [targetHandle, setTargetHandle] = useState('');
    const [targetRole, setTargetRole] = useState('');
    const [targetFollowers, setTargetFollowers] = useState<number>(8_000_000);
    const [beefKind, setBeefKind] = useState<'subtweet' | 'call_out' | 'diss_track'>(
      'call_out',
    );
    const [reason, setReason] = useState('');
    const [content, setContent] = useState('');
    const [dissTitle, setDissTitle] = useState('');
    const [dissGenre, setDissGenre] = useState('West Coast Hip-Hop');

    const [escalateBeefId, setEscalateBeefId] = useState<string | null>(null);
    const [escalateAction, setEscalateAction] = useState<'subtweet' | 'diss_track'>(
      'diss_track',
    );
    const [escalateDraft, setEscalateDraft] = useState('');
    const [escalateDissTitle, setEscalateDissTitle] = useState('');
    const [escalateDissGenre, setEscalateDissGenre] = useState('Rage');

    const beefs = useMemo(() => phone.beefs || [], [phone.beefs]);
    const activeMeta = useMemo(
      () => computeActiveBeefFameMultiplier(phone),
      [phone],
    );

    const suggestedRivals = useMemo(() => {
      const q = targetSearch.trim().toLowerCase();
      const pool = [
        ...SHOWBIZ_NPC_DIRECTORY.filter(
          (n) =>
            n.category === 'us_uk_music' ||
            n.category === 'kpop' ||
            n.category === 'hollywood_fashion' ||
            n.category === 'asia_vpop' ||
            n.category === 'producer_ceo',
        ).map((n) => ({
          name: n.name,
          handle: n.handle,
          role: n.role,
          followers: n.followers,
        })),
        ...(phone.contacts || []).map((c) => ({
          name: c.name,
          handle: c.handle,
          role: c.role || 'Nghệ sĩ trong save',
          followers: c.followers || 1_500_000,
        })),
      ];
      const seen = new Set<string>();
      const unique = pool.filter((item) => {
        const k = item.name.toLowerCase();
        if (seen.has(k) || k === mcName.toLowerCase()) return false;
        seen.add(k);
        return true;
      });
      if (!q) return unique.slice(0, 10);
      return unique
        .filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.handle.toLowerCase().includes(q) ||
            item.role.toLowerCase().includes(q),
        )
        .slice(0, 10);
    }, [mcName, phone.contacts, targetSearch]);

    const handlePickRival = (item: {
      name: string;
      handle: string;
      role: string;
      followers: number;
    }) => {
      setTargetName(item.name);
      setTargetHandle(item.handle);
      setTargetRole(item.role);
      setTargetFollowers(item.followers);
      if (!reason.trim()) {
        setReason(`Tranh ngôi vị & đối đầu trực diện cùng ${item.name} trên BXH / MXH`);
      }
      if (!content.trim()) {
        setContent(
          beefKind === 'diss_track'
            ? `Khỏi cần bóng gió nữa ${item.handle}, nghe trọn bản này rồi tự soi lại vị trí của mình trên BXH đi.`
            : `Nói thẳng luôn cho đỡ vòng vo ${item.handle}: đường đua này thắng bằng thực lực và âm nhạc, không phải chiêu trò.`,
        );
      }
    };

    const handleLaunchBeef = () => {
      const cleanName = targetName.trim();
      if (!cleanName) {
        onShowBanner?.('Hãy chọn hoặc nhập tên đối thủ muốn mở Beef.', 'err');
        return;
      }
      const cleanContent =
        content.trim() ||
        (beefKind === 'diss_track'
          ? `Thả thẳng bản diss "${dissTitle.trim() || 'No Mercy'}" (${dissGenre}) nhắm vào ${cleanName} — để âm nhạc và BXH phân định!`
          : `Lên tiếng cà khịa trực diện ${cleanName} trên MXH: đường đua này không có chỗ cho sự mờ nhạt.`);

      let summaryMsg = '';
      let createdBeef: ShowbizBeefItem | null = null;
      onUpdatePhone((prev) => {
        const res = startShowbizBeef(state, prev, {
          targetName: cleanName,
          targetHandle: targetHandle.trim() || undefined,
          targetRole: targetRole.trim() || undefined,
          targetFollowers,
          kind: beefKind,
          reason:
            reason.trim() ||
            `Va chạm trực diện giữa ${mcName} và ${cleanName}`,
          content: cleanContent,
          dissTrackTitle:
            beefKind === 'diss_track'
              ? dissTitle.trim() || 'No Filter (Diss)'
              : undefined,
          dissGenre: beefKind === 'diss_track' ? dissGenre : undefined,
        });
        summaryMsg = res.summary;
        createdBeef = res.beef;
        return res.nextPhone;
      });

      setContent('');
      setDissTitle('');
      setReason('');
      if (summaryMsg) {
        onShowBanner?.(summaryMsg, 'info');
      }
      if (createdBeef) {
        // Clear search
        setTargetSearch('');
      }
    };

    const handleQuickEscalate = (
      beef: ShowbizBeefItem,
      action: 'subtweet' | 'diss_track' | 'rival_reply' | 'truce',
      custom?: { content?: string; dissTrackTitle?: string; dissGenre?: string },
    ) => {
      let msg = '';
      onUpdatePhone((prev) => {
        const res = escalateShowbizBeef(state, prev, beef.id, action, custom);
        msg = res.summary;
        return res.nextPhone;
      });
      if (msg) {
        onShowBanner?.(msg, 'info');
      }
      if (escalateBeefId === beef.id) {
        setEscalateBeefId(null);
        setEscalateDraft('');
        setEscalateDissTitle('');
      }
    };

    return (
      <div className="space-y-3">
        {/* Hero Fame Multiplier & PR Pressure Header */}
        <div className="rounded-2xl border border-rose-400/25 bg-gradient-to-br from-[#2a101d] via-[#171225] to-[#0f1729] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 via-orange-500 to-amber-500 text-white shadow-md">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  Beef &amp; Tăng Tốc Fame ({beefs.length})
                </h3>
                <p className="text-[11px] text-rose-200/85">
                  Châm ngòi đối đầu, thả diss track &amp; kéo mạnh độ phủ sóng, stream BXH, Threads hai chiều.
                </p>
              </div>
            </div>
            {onOpenThreads && (
              <button
                type="button"
                onClick={onOpenThreads}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-xl bg-white/[0.08] px-2.5 text-[11px] font-semibold text-rose-100 ring-1 ring-inset ring-white/15 hover:bg-white/[0.14]"
              >
                <Zap className="h-3.5 w-3.5 text-amber-300" />
                <span>Xem sóng Threads</span>
              </button>
            )}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-black/35 px-2.5 py-2 ring-1 ring-inset ring-white/[0.07]">
              <div className="text-[10px] text-slate-400">Hệ số Fame / Stream</div>
              <div className="mt-0.5 flex items-center gap-1 text-base font-extrabold text-amber-300 tabular-nums">
                <TrendingUp className="h-4 w-4 shrink-0" />
                <span>×{activeMeta.multiplier.toFixed(2)}</span>
              </div>
            </div>
            <div className="rounded-xl bg-black/35 px-2.5 py-2 ring-1 ring-inset ring-white/[0.07]">
              <div className="text-[10px] text-slate-400">Beef đang nóng</div>
              <div className="mt-0.5 text-base font-extrabold text-rose-300 tabular-nums">
                {activeMeta.activeCount}{' '}
                <span className="text-[10.5px] font-semibold text-slate-400">
                  ({activeMeta.maxHeat}° max)
                </span>
              </div>
            </div>
            <div className="rounded-xl bg-black/35 px-2.5 py-2 ring-1 ring-inset ring-white/[0.07]">
              <div className="text-[10px] text-slate-400">Áp lực PR / Hình ảnh</div>
              <div
                className={`mt-0.5 text-base font-extrabold tabular-nums ${
                  activeMeta.maxImagePressure >= 70
                    ? 'text-rose-400'
                    : activeMeta.maxImagePressure >= 40
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                }`}
              >
                {activeMeta.maxImagePressure}/100
              </div>
            </div>
          </div>
        </div>

        {/* Create New Beef Panel */}
        <div className="space-y-2.5 rounded-2xl bg-[#131d2f]/95 p-3.5 ring-1 ring-white/[0.08]">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100">
            <Swords className="h-4 w-4 text-orange-400" />
            <span>Châm ngòi Beef / Thả Diss mới</span>
          </div>

          {/* Search & quick pick rival */}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={targetSearch}
              onChange={(e) => setTargetSearch(e.target.value)}
              placeholder="Tìm đối thủ nhanh (Drake, Kendrick, Travis Scott, Karina, Kanye...)"
              className="min-h-[36px] w-full rounded-xl bg-[#0c1322] pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-rose-400/50"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {suggestedRivals.map((rival) => {
              const selected = targetName.toLowerCase() === rival.name.toLowerCase();
              return (
                <button
                  key={`${rival.name}_${rival.handle}`}
                  type="button"
                  onClick={() => handlePickRival(rival)}
                  className={`rounded-lg px-2 py-1 text-[10.5px] font-semibold ring-1 ring-inset transition-colors ${
                    selected
                      ? 'bg-rose-500/25 text-rose-100 ring-rose-400/45'
                      : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.09]'
                  }`}
                >
                  {rival.name}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={targetName}
              onChange={(e) => setTargetName(e.target.value)}
              placeholder="Tên đối thủ / Nghệ sĩ muốn gọi tên..."
              className="min-h-[38px] rounded-xl bg-[#0c1322] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-rose-400/50"
            />
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ngòi nổ / Lý do (VD: tranh #1 BXH, cà khịa phỏng vấn...)"
              className="min-h-[38px] rounded-xl bg-[#0c1322] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-rose-400/50"
            />
          </div>

          {/* Style selector */}
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['subtweet', 'Đá xéo MXH', Megaphone],
                ['call_out', 'Gọi thẳng tên', Flame],
                ['diss_track', 'Thả Diss Track', Mic],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setBeefKind(id)}
                className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-bold ring-1 ring-inset transition-colors ${
                  beefKind === id
                    ? 'bg-rose-500/25 text-rose-100 ring-rose-400/50'
                    : 'bg-[#0c1322] text-slate-300 ring-white/[0.08] hover:bg-white/[0.07]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {beefKind === 'diss_track' && (
            <div className="space-y-2 rounded-xl bg-[#0b1120] p-2.5 ring-1 ring-inset ring-rose-400/25">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={dissTitle}
                  onChange={(e) => setDissTitle(e.target.value)}
                  placeholder="Tên Diss Track (VD: 4AM In Holmby, No Filter...)"
                  className="min-h-[36px] rounded-lg bg-[#131d2f] px-2.5 text-xs text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-rose-400/50"
                />
                <input
                  type="text"
                  value={dissGenre}
                  onChange={(e) => setDissGenre(e.target.value)}
                  placeholder="Thể loại beat (Rage, Trap, Drill, West Coast...)"
                  className="min-h-[36px] rounded-lg bg-[#131d2f] px-2.5 text-xs text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-rose-400/50"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {DISS_GENRE_QUICK.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setDissGenre(g.label)}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                      dissGenre === g.label
                        ? 'bg-orange-500/25 text-orange-100 ring-orange-400/45'
                        : 'bg-white/[0.04] text-slate-400 ring-white/[0.07] hover:text-slate-200'
                    }`}
                  >
                    {g.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          )}

          <textarea
            rows={2}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Nội dung bài đăng cà khịa / câu punchline diss nhắm vào đối thủ..."
            className="w-full rounded-xl bg-[#0c1322] p-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-rose-400/50"
          />

          <button
            type="button"
            onClick={handleLaunchBeef}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 px-4 text-xs font-extrabold text-white shadow-md transition-opacity hover:opacity-95 active:scale-[0.99]"
          >
            <Flame className="h-4 w-4 shrink-0" />
            <span>
              {beefKind === 'diss_track'
                ? 'Thả Diss Track & Bùng Nổ Fame Ngay'
                : 'Châm Ngòi Beef Trên MXH & Threads'}
            </span>
          </button>
        </div>

        {/* Active & History Beefs List */}
        {beefs.length === 0 ? (
          <div className="rounded-2xl bg-[#131d2f]/80 p-5 text-center ring-1 ring-white/[0.06]">
            <Sparkles className="mx-auto h-6 w-6 text-amber-300/80" />
            <p className="mt-1.5 text-xs font-semibold text-slate-200">
              Chưa có vụ Beef nào đang diễn ra.
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Chọn một nghệ sĩ ở trên để cà khịa MXH hoặc thả diss track — đẩy tốc độ tăng Fame &amp; Streams lên tới ×2.8!
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {beefs.map((beef) => {
              const stMeta = BEEF_STATUS_META[beef.status] || BEEF_STATUS_META.brewing;
              const isCustomOpen = escalateBeefId === beef.id;
              return (
                <article
                  key={beef.id}
                  className="space-y-2.5 rounded-2xl bg-[#131d2f]/95 p-3.5 ring-1 ring-white/[0.08]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-extrabold text-white">
                          {mcName} vs {beef.targetName}
                        </span>
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[9.5px] font-bold ring-1 ring-inset ${stMeta.cls}`}
                        >
                          {stMeta.label}
                        </span>
                        <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[9.5px] font-extrabold text-amber-200 tabular-nums">
                          Fame ×{beef.fameVelocityMultiplier}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-slate-400">
                        {beef.targetHandle} · {beef.reason}
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {beef.storyDateLabel || 'Mốc hiện tại'}
                    </span>
                  </div>

                  {/* Heat & PR Pressure Bars */}
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0b1220] p-2.5 ring-1 ring-inset ring-white/[0.05]">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-400">Độ nóng dư luận</span>
                        <span className="font-bold text-rose-300 tabular-nums">
                          {beef.heatLevel}/100°
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500"
                          style={{ width: `${Math.min(100, beef.heatLevel)}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-400">Áp lực PR / Hình ảnh</span>
                        <span className="font-bold text-amber-200 tabular-nums">
                          {beef.imagePressure}/100
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className={`h-full rounded-full ${
                            beef.imagePressure >= 70
                              ? 'bg-rose-500'
                              : beef.imagePressure >= 40
                                ? 'bg-amber-400'
                                : 'bg-emerald-400'
                          }`}
                          style={{ width: `${Math.min(100, beef.imagePressure)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-300 tabular-nums">
                    <span>
                      Tổng Fame kéo thêm:{' '}
                      <strong className="text-emerald-300">
                        +{formatCompactMediaCount(beef.totalFameGained)}
                      </strong>
                    </span>
                    <span>
                      Streams BXH:{' '}
                      <strong className="text-sky-300">
                        +{formatCompactMediaCount(beef.totalStreamBoost)}
                      </strong>
                    </span>
                    {beef.publicSentiment === 'backlash_risk' && (
                      <span className="inline-flex items-center gap-1 text-rose-300">
                        <AlertTriangle className="h-3 w-3" />
                        Dư luận tranh cãi gắt
                      </span>
                    )}
                  </div>

                  {/* Recent Rounds Timeline */}
                  <div className="space-y-1.5">
                    {beef.rounds.slice(0, 3).map((r) => (
                      <div
                        key={r.id}
                        className="rounded-xl bg-[#0c1322] px-2.5 py-2 text-[11px] ring-1 ring-inset ring-white/[0.05]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span
                            className={`font-bold ${
                              r.actor === 'rival'
                                ? 'text-rose-300'
                                : 'text-sky-300'
                            }`}
                          >
                            {r.actorName}
                            {r.title ? ` · "${r.title}"` : ''}
                            {r.genre ? ` (${r.genre})` : ''}
                          </span>
                          <span className="text-[9.5px] text-emerald-300 tabular-nums">
                            +{formatCompactMediaCount(r.fameGain)} fame
                          </span>
                        </div>
                        <p className="mt-0.5 leading-snug text-slate-200">
                          {r.content}
                        </p>
                        {r.reactionSummary && (
                          <p className="mt-1 text-[10px] text-slate-400">
                            → {r.reactionSummary}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Quick Counter / Escalation Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-2">
                    {beef.status !== 'truce' && beef.status !== 'ended' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEscalateBeefId(isCustomOpen ? null : beef.id);
                            setEscalateAction('diss_track');
                          }}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-rose-500/20 px-2.5 text-[10.5px] font-bold text-rose-100 ring-1 ring-inset ring-rose-400/35 hover:bg-rose-500/30"
                        >
                          <Mic className="h-3 w-3" />
                          <span>Tung Diss / Cà khịa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickEscalate(beef, 'rival_reply')}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-amber-500/18 px-2.5 text-[10.5px] font-bold text-amber-100 ring-1 ring-inset ring-amber-400/35 hover:bg-amber-500/28"
                        >
                          <Zap className="h-3 w-3" />
                          <span>Đối thủ đáp trả</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickEscalate(beef, 'truce')}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-emerald-500/16 px-2.5 text-[10.5px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/30 hover:bg-emerald-500/25"
                        >
                          <Handshake className="h-3 w-3" />
                          <span>Hạ nhiệt / Chốt hạ</span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onBridgeToStory(buildBeefStoryBridgePrompt(beef, mcName), {
                          autoSend: true,
                        })
                      }
                      className="ml-auto inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-sky-500/18 px-2.5 text-[10.5px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/32 hover:bg-sky-500/28"
                    >
                      <ArrowUpRight className="h-3 w-3" />
                      <span>Vào truyện</span>
                    </button>
                  </div>

                  {/* Inline Escalation Drawer */}
                  {isCustomOpen && (
                    <div className="space-y-2 rounded-xl bg-[#0a101e] p-2.5 ring-1 ring-inset ring-rose-400/30">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEscalateAction('diss_track')}
                          className={`rounded-lg px-2.5 py-1 text-[10.5px] font-bold ${
                            escalateAction === 'diss_track'
                              ? 'bg-rose-500/25 text-rose-100'
                              : 'bg-white/[0.05] text-slate-400'
                          }`}
                        >
                          Tung Diss Track
                        </button>
                        <button
                          type="button"
                          onClick={() => setEscalateAction('subtweet')}
                          className={`rounded-lg px-2.5 py-1 text-[10.5px] font-bold ${
                            escalateAction === 'subtweet'
                              ? 'bg-orange-500/25 text-orange-100'
                              : 'bg-white/[0.05] text-slate-400'
                          }`}
                        >
                          Đá xéo MXH tiếp
                        </button>
                      </div>
                      {escalateAction === 'diss_track' && (
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                          <input
                            type="text"
                            value={escalateDissTitle}
                            onChange={(e) => setEscalateDissTitle(e.target.value)}
                            placeholder="Tên Diss Track phản đòn..."
                            className="min-h-[34px] rounded-lg bg-[#131d2f] px-2.5 text-xs text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/10"
                          />
                          <input
                            type="text"
                            value={escalateDissGenre}
                            onChange={(e) => setEscalateDissGenre(e.target.value)}
                            placeholder="Thể loại (Rage, Drill, Trap...)"
                            className="min-h-[34px] rounded-lg bg-[#131d2f] px-2.5 text-xs text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/10"
                          />
                        </div>
                      )}
                      <input
                        type="text"
                        value={escalateDraft}
                        onChange={(e) => setEscalateDraft(e.target.value)}
                        placeholder="Nhập câu đáp trả / punchline (hoặc để trống để tự tạo)..."
                        className="min-h-[34px] w-full rounded-lg bg-[#131d2f] px-2.5 text-xs text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/10"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEscalateBeefId(null)}
                          className="rounded-lg px-2.5 py-1 text-[11px] text-slate-400 hover:text-white"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickEscalate(beef, escalateAction, {
                              content: escalateDraft,
                              dissTrackTitle:
                                escalateAction === 'diss_track'
                                  ? escalateDissTitle || 'Checkmate (Diss)'
                                  : undefined,
                              dissGenre:
                                escalateAction === 'diss_track'
                                  ? escalateDissGenre
                                  : undefined,
                            })
                          }
                          className="rounded-lg bg-rose-500 px-3 py-1 text-[11px] font-bold text-white hover:bg-rose-400"
                        >
                          Phản đòn ngay
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  },
);
ShowbizBeefApp.displayName = 'ShowbizBeefApp';

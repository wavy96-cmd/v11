import type {
  KairoStudioActiveProject,
  KairoStudioEquipmentUpgrade,
  KairoStudioIdeaItem,
  KairoStudioMarketRankItem,
  KairoStudioProfile,
  KairoStudioProjectStats,
  KairoStudioReleasedWork,
  KairoStudioStaffMember,
  MvuKairoStudioMeta,
  MvuSnapshot,
  WorldInfo,
} from '../types/ark';
import {
  DEFAULT_KAIRO_STUDIO_PROFILE,
  getKairoStudioScaleOption,
  getKairoStudioTrackOption,
  normalizeKairoStudioProfile,
} from '../data/kairoStudioBuiltInLorebook';

const KAIRO_STUDIO_PROFILE_CACHE_KEY = 'ark_kairo_studio_profile_cache_v1';

function readKairoProfileCacheMap(): Record<string, KairoStudioProfile> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(KAIRO_STUDIO_PROFILE_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveKairoStudioProfileCache(
  worldName: string,
  profile: KairoStudioProfile,
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const map = readKairoProfileCacheMap();
    const key = String(worldName || '').trim().toLowerCase() || '__default__';
    const normalized = normalizeKairoStudioProfile(profile);
    map[key] = normalized;
    map.__latest__ = normalized;
    window.localStorage.setItem(
      KAIRO_STUDIO_PROFILE_CACHE_KEY,
      JSON.stringify(map),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadKairoStudioProfileCache(
  worldName?: string | null,
): KairoStudioProfile | null {
  const map = readKairoProfileCacheMap();
  const key = String(worldName || '').trim().toLowerCase();
  if (key && map[key]) return normalizeKairoStudioProfile(map[key]);
  if (map.__latest__) return normalizeKairoStudioProfile(map.__latest__);
  return null;
}

export function resolveKairoStudioProfile(
  world?: Pick<WorldInfo, 'name' | 'kairoStudioProfile'> | null,
): KairoStudioProfile {
  if (world?.kairoStudioProfile) {
    return normalizeKairoStudioProfile(world.kairoStudioProfile);
  }
  const cached = loadKairoStudioProfileCache(world?.name);
  if (cached) return cached;
  return normalizeKairoStudioProfile(DEFAULT_KAIRO_STUDIO_PROFILE);
}

export function formatKairoUsd(amount: number, showSign = false): string {
  const n = Number.isFinite(amount) ? Math.round(amount) : 0;
  const absFormatted = Math.abs(n).toLocaleString('en-US');
  if (n < 0) return `-${absFormatted} USD`;
  if (showSign && n > 0) return `+${absFormatted} USD`;
  return `${absFormatted} USD`;
}

export function formatKairoCompactNumber(num: number): string {
  const n = Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return n.toLocaleString('en-US');
}

export function buildKairoStudioProfilePromptBlock(
  profile?: Partial<KairoStudioProfile> | null,
): string {
  const p = normalizeKairoStudioProfile(profile);
  const track = getKairoStudioTrackOption(p.trackId);
  const scale = getKairoStudioScaleOption(p.scaleId);
  return [
    '[HỒ SƠ KHỞI NGHIỆP KAIRO STUDIO — GHIM CỐ ĐỊNH MỌI LƯỢT]',
    `- Tên Studio / Công ty: ${p.studioName}`,
    `- Lĩnh vực khởi đầu: ${track.label} (${track.mediumLabel})`,
    `- Trụ sở khởi nghiệp: ${p.headquarters}`,
    `- Quy mô xuất phát: ${scale.label} (Trụ sở: ${scale.hqScaleLabel} · Quỹ khởi đầu: ${formatKairoUsd(p.startingFundsUsd)} · Tiền thuê ước tính: ${formatKairoUsd(scale.monthlyRentUsd)}/tháng)`,
    `- Bối cảnh nền: Thế giới hiện đại năm 2026 chân thực (mạng xã hội, độc giả/game thủ/khán giả, BXH doanh số, đối thủ cạnh tranh tại Tokyo/Thượng Hải/Seoul/Los Angeles và Lễ Trao Giải cuối năm).`,
    `- Nhịp thời gian quản lý: Năm · Tháng · Tuần (4 tuần = 1 tháng; chốt sổ Thu/Chi cuối mỗi tháng; đi nghiên cứu +1–3 ngày, lên ý tưởng +1 tuần, chạy sản xuất +2–4 tuần).`,
  ].join('\n');
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n =
    typeof val === 'number'
      ? val
      : typeof val === 'string'
        ? Number(val.replace(/[^\d.-]/g, ''))
        : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function parseLooseMoneyUsd(raw: unknown, fallback = 0): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.round(raw);
  const s = String(raw ?? '').trim();
  if (!s) return fallback;
  const isNeg = /^\s*-/.test(s) || /âm|lỗ/i.test(s);
  const cleaned = s.replace(/,/g, '').replace(/\.(?=\d{3}(?:\D|$))/g, '');
  const m = cleaned.match(/(\d+(?:\.\d+)?)\s*(k|m|b|triệu|tỷ|nghìn|ngàn)?/i);
  if (!m) return fallback;
  let num = Number(m[1]);
  if (!Number.isFinite(num)) return fallback;
  const unit = (m[2] || '').toLowerCase();
  if (unit === 'k' || unit === 'nghìn' || unit === 'ngàn') num *= 1_000;
  else if (unit === 'm' || unit === 'triệu') num *= 1_000_000;
  else if (unit === 'b' || unit === 'tỷ') num *= 1_000_000_000;
  return Math.round(isNeg ? -Math.abs(num) : num);
}

function parseLooseCount(raw: unknown, fallback = 0): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.max(0, Math.round(raw));
  const s = String(raw ?? '').trim();
  if (!s) return fallback;
  const cleaned = s.replace(/,/g, '').replace(/\.(?=\d{3}(?:\D|$))/g, '');
  const m = cleaned.match(/(\d+(?:\.\d+)?)\s*(k|m|triệu|nghìn|ngàn)?/i);
  if (!m) return fallback;
  let num = Number(m[1]);
  if (!Number.isFinite(num)) return fallback;
  const unit = (m[2] || '').toLowerCase();
  if (unit === 'k' || unit === 'nghìn' || unit === 'ngàn') num *= 1_000;
  else if (unit === 'm' || unit === 'triệu') num *= 1_000_000;
  return Math.max(0, Math.round(num));
}

function normalizeKey(s: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function normalizeCompatibility(
  raw: unknown,
): KairoStudioActiveProject['compatibility'] {
  const s = String(raw || '').toLowerCase();
  if (/độc\s*đáo|doc\s*dao|amazing|đỉnh|dinh/.test(s)) return 'Độc đáo';
  if (/tuyệt\s*vời|tuyet\s*voi|great|rất\s*hợp|rat\s*hop/.test(s)) return 'Tuyệt vời';
  if (/lệch\s*pha|lech\s*pha|bad|không\s*hợp|khong\s*hop/.test(s)) return 'Lệch pha';
  return 'Bình thường';
}

function normalizeProjectPhase(raw: unknown): KairoStudioActiveProject['phase'] {
  const s = String(raw || '').toLowerCase();
  if (/bản\s*quyền|chuyển\s*thể|media\s*mix|tái\s*bản/.test(s)) {
    return 'Khai Thác Bản Quyền';
  }
  if (/phát\s*hành|chấm\s*điểm|ra\s*mắt/.test(s)) {
    return 'Phát Hành & Chấm Điểm';
  }
  if (/kiểm\s*thử|fix\s*bug|hoàn\s*thiện|hiệu\s*đính/.test(s)) {
    return 'Kiểm Thử & Hoàn Thiện';
  }
  if (/sản\s*xuất|deadline|vẽ|lập\s*trình|dựng/.test(s)) {
    return 'Sản Xuất & Chạy Deadline';
  }
  return 'Lên Ý Tưởng';
}

function normalizeStaffKind(raw: unknown): KairoStudioStaffMember['kind'] {
  const s = String(raw || '').toLowerCase();
  if (/biên\s*tập|nxb|nhà\s*xuất\s*bản|tạp\s*chí/.test(s)) return 'Biên tập viên / NXB';
  if (/đối\s*tác|seiyuu|diễn\s*viên\s*lồng\s*tiếng|nhà\s*phát\s*hành|đầu\s*tư/.test(s)) {
    return 'Đối tác / Seiyuu';
  }
  if (/đối\s*thủ|đồng\s*nghiệp|rival/.test(s)) return 'Đối thủ / Đồng nghiệp';
  return 'Nhân sự nội bộ';
}

function normalizeIdeaKind(raw: unknown): KairoStudioIdeaItem['kind'] {
  const s = String(raw || '').toLowerCase();
  if (/thể\s*loại|the\s*loai|genre/.test(s)) return 'Thể loại';
  if (/tư\s*liệu|nghiên\s*cứu|research|kỹ\s*thuật|engine/.test(s)) {
    return 'Tư liệu nghiên cứu';
  }
  return 'Chủ đề';
}

export function buildDefaultMarketRankings(
  studioName: string,
  trackId: KairoStudioProfile['trackId'],
  fame = 10,
): KairoStudioMarketRankItem[] {
  const rivalsByTrack: Record<
    KairoStudioProfile['trackId'],
    Array<{ name: string; region: string; metric: string }>
  > = {
    manga: [
      { name: 'Shuei Weekly Works', region: 'Tokyo · Manga Tuần San', metric: '12.4M bản in/năm' },
      { name: 'Kurogane Press Studio', region: 'Tokyo · Seinen & Action', metric: '6.8M bản in/năm' },
      { name: 'Han River Webtoon Lab', region: 'Seoul · Webtoon Cuộn Dọc', metric: '4.1M lượt đọc/tuần' },
    ],
    anime: [
      { name: 'Mappa-X Pictures', region: 'Tokyo · Anime Bom Tấn', metric: 'Điểm TB 36/40 · 8 giải' },
      { name: 'Sakura Frame Works', region: 'Tokyo · Đời Thường & Âm Nhạc', metric: 'Điểm TB 34/40 · 5 giải' },
      { name: 'Pudong Donghua Vision', region: 'Thượng Hải · 3D/2D Streaming', metric: '180M lượt xem/mùa' },
    ],
    gamedev: [
      { name: 'Nintoku Entertainment', region: 'Tokyo · Console & AAA', metric: 'Điểm TB 37/40 · 14M bản' },
      { name: 'HoYoStar Interactive', region: 'Thượng Hải · ACGN Toàn Cầu', metric: 'Doanh thu top 1 Châu Á' },
      { name: 'Sunset Ridge Games', region: 'Los Angeles · Game AAA', metric: 'Điểm TB 35/40 · GOTY' },
    ],
    multi_entertainment: [
      { name: 'Kadokawa-Next Group', region: 'Tokyo · Media Mix IP', metric: '35+ IP đa ngành' },
      { name: 'Starlight Entertainment HQ', region: 'Los Angeles · Điện ảnh & Game', metric: 'Đế chế toàn cầu' },
      { name: 'Xujiahui ACGN Alliance', region: 'Thượng Hải · Game & Anime', metric: '20+ IP đình đám' },
    ],
  };
  const rivals = rivalsByTrack[trackId] || rivalsByTrack.gamedev;
  return [
    ...rivals.map((r, idx) => ({
      rank: idx + 1,
      studioOrWork: r.name,
      regionOrCategory: r.region,
      metric: r.metric,
      isPlayer: false,
    })),
    {
      rank: 48,
      studioOrWork: studioName,
      regionOrCategory: 'Tân binh khởi nghiệp 2026',
      metric: `Danh tiếng ${fame} · Đang vươn lên`,
      isPlayer: true,
    },
  ];
}

export function createDefaultKairoStudioMeta(
  profile?: Partial<KairoStudioProfile> | null,
  mcName?: string,
): MvuKairoStudioMeta {
  const p = normalizeKairoStudioProfile(profile);
  const track = getKairoStudioTrackOption(p.trackId);
  const scale = getKairoStudioScaleOption(p.scaleId);
  const founderName = (mcName || '').trim() || 'Sáng lập viên';

  const equipment: KairoStudioEquipmentUpgrade[] = track.starterEquipment.map((eq) => ({
    name: eq.name,
    category: eq.category,
    tier: eq.tier,
    bonus: eq.bonus,
    status: 'Đang sử dụng',
  }));

  const unlockedIdeas: KairoStudioIdeaItem[] = track.starterIdeas.map((idea) => ({
    name: idea.name,
    kind: idea.kind,
    source: idea.source,
    level: 1,
  }));

  const staffAndPartners: KairoStudioStaffMember[] = [
    {
      name: founderName,
      role: 'Người sáng lập & Giám đốc sáng tạo',
      kind: 'Nhân sự nội bộ',
      skillSummary: `Định hướng ${track.mediumLabel} · Sáng tạo & Quản lý`,
      monthlySalaryUsd: 0,
      staminaPct: 100,
      inspirationStatus: 'Hứng khởi',
      affinity: 100,
      note: 'Chủ studio — chịu trách nhiệm tài chính, định hướng dự án và giữ lửa cho cả đội.',
    },
  ];

  return {
    studioName: p.studioName,
    studioLevel: 1,
    hqScaleLabel: scale.hqScaleLabel,
    headquarters: p.headquarters,
    trackId: p.trackId,
    trackLabel: track.label,
    timeYear: 1,
    timeMonth: 1,
    timeWeek: 1,
    timeLabel: 'Năm 1 · Tháng 1 · Tuần 1 (2026)',
    fundsUsd: p.startingFundsUsd,
    monthlyNetUsd: -scale.monthlyRentUsd,
    monthlyIncomeUsd: 0,
    monthlyExpenseUsd: scale.monthlyRentUsd,
    fame: p.scaleId === 'indie_funded' ? 25 : p.scaleId === 'small_office' ? 12 : 5,
    fans: p.scaleId === 'indie_funded' ? 1200 : p.scaleId === 'small_office' ? 350 : 50,
    researchPoints: 10,
    currentTrend: 'Xu hướng đầu năm 2026: Tác phẩm giàu cảm xúc đời thực & ý tưởng độc lạ',
    activeProject: null,
    equipment,
    unlockedIdeas,
    staffAndPartners,
    releasedWorks: [],
    marketRankings: buildDefaultMarketRankings(
      p.studioName,
      p.trackId,
      p.scaleId === 'indie_funded' ? 25 : p.scaleId === 'small_office' ? 12 : 5,
    ),
    awardsWon: [],
    currentGoal: `Nghiên cứu nguồn cảm hứng, chốt ý tưởng và hoàn thành tác phẩm ${track.mediumLabel} đầu tay vượt mốc 32/40 (Hall of Fame).`,
    summaryEquipmentIdeas: `${equipment.map((e) => `${e.name} (${e.tier})`).join(', ')} · Ý tưởng: ${unlockedIdeas.map((i) => i.name).join(', ')}`,
  };
}

export function sanitizeMvuKairoStudioMeta(
  raw: unknown,
  fallback?: MvuKairoStudioMeta | null,
): MvuKairoStudioMeta {
  const base = fallback || createDefaultKairoStudioMeta();
  if (!raw || typeof raw !== 'object') return base;
  const rec = raw as Record<string, unknown>;

  const studioName =
    typeof rec.studioName === 'string' && rec.studioName.trim()
      ? rec.studioName.trim()
      : typeof rec.studio_name === 'string' && rec.studio_name.trim()
        ? rec.studio_name.trim()
        : base.studioName;
  const studioLevel = clampInt(
    rec.studioLevel ?? rec.studio_level ?? rec.level,
    1,
    99,
    base.studioLevel,
  );
  const hqScaleLabel =
    typeof rec.hqScaleLabel === 'string' && rec.hqScaleLabel.trim()
      ? rec.hqScaleLabel.trim()
      : typeof rec.hq_scale_label === 'string' && rec.hq_scale_label.trim()
        ? rec.hq_scale_label.trim()
        : base.hqScaleLabel;
  const headquarters =
    typeof rec.headquarters === 'string' && rec.headquarters.trim()
      ? rec.headquarters.trim()
      : base.headquarters;

  const trackIdRaw = String(rec.trackId ?? rec.track_id ?? base.trackId);
  const trackOpt = getKairoStudioTrackOption(trackIdRaw);

  const timeYear = clampInt(rec.timeYear ?? rec.time_year ?? rec.year, 1, 999, base.timeYear);
  const timeMonth = clampInt(rec.timeMonth ?? rec.time_month ?? rec.month, 1, 12, base.timeMonth);
  const timeWeek = clampInt(rec.timeWeek ?? rec.time_week ?? rec.week, 1, 4, base.timeWeek);
  const timeLabel =
    typeof rec.timeLabel === 'string' && rec.timeLabel.trim()
      ? rec.timeLabel.trim()
      : `Năm ${timeYear} · Tháng ${timeMonth} · Tuần ${timeWeek}`;

  const fundsUsd =
    rec.fundsUsd !== undefined || rec.funds_usd !== undefined
      ? parseLooseMoneyUsd(rec.fundsUsd ?? rec.funds_usd, base.fundsUsd)
      : base.fundsUsd;
  const monthlyIncomeUsd =
    rec.monthlyIncomeUsd !== undefined || rec.monthly_income_usd !== undefined
      ? Math.max(0, parseLooseMoneyUsd(rec.monthlyIncomeUsd ?? rec.monthly_income_usd, base.monthlyIncomeUsd))
      : base.monthlyIncomeUsd;
  const monthlyExpenseUsd =
    rec.monthlyExpenseUsd !== undefined || rec.monthly_expense_usd !== undefined
      ? Math.max(0, parseLooseMoneyUsd(rec.monthlyExpenseUsd ?? rec.monthly_expense_usd, base.monthlyExpenseUsd))
      : base.monthlyExpenseUsd;
  const monthlyNetUsd =
    rec.monthlyNetUsd !== undefined || rec.monthly_net_usd !== undefined
      ? parseLooseMoneyUsd(rec.monthlyNetUsd ?? rec.monthly_net_usd, base.monthlyNetUsd)
      : monthlyIncomeUsd - monthlyExpenseUsd;

  const fame = clampInt(rec.fame, 0, 999999, base.fame);
  const fans = parseLooseCount(rec.fans, base.fans);
  const researchPoints = clampInt(
    rec.researchPoints ?? rec.research_points ?? rec.rp,
    0,
    999999,
    base.researchPoints,
  );
  const currentTrend =
    typeof rec.currentTrend === 'string' && rec.currentTrend.trim()
      ? rec.currentTrend.trim()
      : base.currentTrend;

  // Active project
  let activeProject: KairoStudioActiveProject | null = base.activeProject;
  const rawProj = rec.activeProject ?? rec.active_project;
  if (rawProj === null) {
    activeProject = null;
  } else if (rawProj && typeof rawProj === 'object') {
    const p = rawProj as Record<string, unknown>;
    const title = String(p.title ?? p.name ?? '').trim();
    if (title && !/^(?:chưa\s*có|trống|none|không\s*có)$/i.test(title)) {
      const rawStats =
        p.stats && typeof p.stats === 'object'
          ? (p.stats as Record<string, unknown>)
          : {};
      const stats: KairoStudioProjectStats = {
        artGraphics: clampInt(
          rawStats.artGraphics ?? rawStats.art_graphics ?? rawStats.art ?? p.artGraphics,
          0,
          9999,
          base.activeProject?.stats.artGraphics ?? 0,
        ),
        storyScript: clampInt(
          rawStats.storyScript ?? rawStats.story_script ?? rawStats.story ?? p.storyScript,
          0,
          9999,
          base.activeProject?.stats.storyScript ?? 0,
        ),
        soundRhythm: clampInt(
          rawStats.soundRhythm ?? rawStats.sound_rhythm ?? rawStats.sound ?? p.soundRhythm,
          0,
          9999,
          base.activeProject?.stats.soundRhythm ?? 0,
        ),
        creativity: clampInt(
          rawStats.creativity ?? rawStats.fun ?? p.creativity,
          0,
          9999,
          base.activeProject?.stats.creativity ?? 0,
        ),
      };
      activeProject = {
        title,
        medium: String(p.medium || trackOpt.mediumLabel).trim(),
        genre: String(p.genre || 'Đang chọn').trim(),
        theme: String(p.theme || 'Đang chọn').trim(),
        compatibility: normalizeCompatibility(p.compatibility),
        phase: normalizeProjectPhase(p.phase),
        progressPct: clampInt(p.progressPct ?? p.progress_pct ?? p.progress, 0, 100, 0),
        stats,
        ...(typeof p.platformOrPublisher === 'string' && p.platformOrPublisher.trim()
          ? { platformOrPublisher: p.platformOrPublisher.trim() }
          : {}),
        ...(typeof p.note === 'string' && p.note.trim() ? { note: p.note.trim() } : {}),
      };
    } else if (title) {
      activeProject = null;
    }
  }

  // Equipment list
  const equipment: KairoStudioEquipmentUpgrade[] = Array.isArray(rec.equipment)
    ? rec.equipment
        .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
        .map((e) => ({
          name: String(e.name || '').trim(),
          category: String(e.category || 'Cơ sở vật chất').trim(),
          tier: String(e.tier || 'Cấp 1').trim(),
          bonus: String(e.bonus || 'Hỗ trợ sản xuất').trim(),
          ...(typeof e.status === 'string' && e.status.trim()
            ? { status: e.status.trim() }
            : {}),
        }))
        .filter((e) => Boolean(e.name))
    : base.equipment;

  // Unlocked ideas
  const rawIdeas = rec.unlockedIdeas ?? rec.unlocked_ideas;
  const unlockedIdeas: KairoStudioIdeaItem[] = Array.isArray(rawIdeas)
    ? rawIdeas
        .map((item): KairoStudioIdeaItem | null => {
          if (typeof item === 'string' && item.trim()) {
            return {
              name: item.trim(),
              kind: 'Chủ đề',
              level: 1,
            };
          }
          if (!item || typeof item !== 'object') return null;
          const r = item as Record<string, unknown>;
          const name = String(r.name || '').trim();
          if (!name) return null;
          return {
            name,
            kind: normalizeIdeaKind(r.kind),
            ...(typeof r.source === 'string' && r.source.trim()
              ? { source: r.source.trim() }
              : {}),
            level: clampInt(r.level, 1, 10, 1),
          };
        })
        .filter((x): x is KairoStudioIdeaItem => x !== null)
    : base.unlockedIdeas;

  // Staff & partners
  const rawStaff = rec.staffAndPartners ?? rec.staff_and_partners ?? rec.staff;
  const staffAndPartners: KairoStudioStaffMember[] = Array.isArray(rawStaff)
    ? rawStaff
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .map((s) => ({
          name: String(s.name || '').trim(),
          role: String(s.role || 'Thành viên').trim(),
          kind: normalizeStaffKind(s.kind),
          skillSummary: String(s.skillSummary ?? s.skill_summary ?? s.skills ?? 'Đa năng').trim(),
          monthlySalaryUsd: Math.max(
            0,
            parseLooseMoneyUsd(s.monthlySalaryUsd ?? s.monthly_salary_usd ?? s.salary, 0),
          ),
          staminaPct: clampInt(s.staminaPct ?? s.stamina_pct ?? s.stamina, 0, 100, 85),
          inspirationStatus: String(
            s.inspirationStatus ?? s.inspiration_status ?? s.inspiration ?? 'Ổn định',
          ).trim(),
          ...(s.affinity !== undefined
            ? { affinity: clampInt(s.affinity, -100, 100, 50) }
            : {}),
          ...(typeof s.note === 'string' && s.note.trim() ? { note: s.note.trim() } : {}),
        }))
        .filter((s) => Boolean(s.name))
    : base.staffAndPartners;

  // Released works
  const rawWorks = rec.releasedWorks ?? rec.released_works;
  const releasedWorks: KairoStudioReleasedWork[] = Array.isArray(rawWorks)
    ? rawWorks
        .filter((w): w is Record<string, unknown> => Boolean(w && typeof w === 'object'))
        .map((w) => {
          const scoresArr = Array.isArray(w.criticScores ?? w.critic_scores)
            ? ((w.criticScores ?? w.critic_scores) as unknown[])
                .map((n) => clampInt(n, 1, 10, 7))
                .slice(0, 4)
            : undefined;
          const computedTotal =
            scoresArr && scoresArr.length === 4
              ? scoresArr.reduce((acc, v) => acc + v, 0)
              : clampInt(w.totalScore ?? w.total_score ?? w.score, 0, 40, 28);
          return {
            title: String(w.title ?? w.name ?? '').trim(),
            medium: String(w.medium || trackOpt.mediumLabel).trim(),
            genreTheme: String(w.genreTheme ?? w.genre_theme ?? '').trim(),
            releaseTime: String(w.releaseTime ?? w.release_time ?? timeLabel).trim(),
            ...(scoresArr && scoresArr.length > 0 ? { criticScores: scoresArr } : {}),
            totalScore: computedTotal,
            hallOfFame: Boolean(w.hallOfFame ?? w.hall_of_fame ?? computedTotal >= 32),
            salesOrViews: String(w.salesOrViews ?? w.sales_or_views ?? 'Đang thống kê').trim(),
            revenueUsd: Math.max(
              0,
              parseLooseMoneyUsd(w.revenueUsd ?? w.revenue_usd ?? w.revenue, 0),
            ),
            ...(typeof w.awards === 'string' && w.awards.trim()
              ? { awards: w.awards.trim() }
              : {}),
            ...(typeof w.adaptations === 'string' && w.adaptations.trim()
              ? { adaptations: w.adaptations.trim() }
              : {}),
            ...(typeof w.criticHighlight === 'string' && w.criticHighlight.trim()
              ? { criticHighlight: w.criticHighlight.trim() }
              : {}),
          };
        })
        .filter((w) => Boolean(w.title))
    : base.releasedWorks;

  // Market rankings
  const rawRankings = rec.marketRankings ?? rec.market_rankings;
  const marketRankings: KairoStudioMarketRankItem[] =
    Array.isArray(rawRankings) && rawRankings.length > 0
      ? rawRankings
          .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
          .map((r, idx) => ({
            rank: clampInt(r.rank, 1, 999, idx + 1),
            studioOrWork: String(r.studioOrWork ?? r.studio_or_work ?? r.name ?? '').trim(),
            regionOrCategory: String(
              r.regionOrCategory ?? r.region_or_category ?? r.region ?? '',
            ).trim(),
            metric: String(r.metric || '').trim(),
            isPlayer: Boolean(r.isPlayer ?? r.is_player),
          }))
          .filter((r) => Boolean(r.studioOrWork))
      : base.marketRankings;

  const awardsWon: string[] = Array.isArray(rec.awardsWon ?? rec.awards_won)
    ? ((rec.awardsWon ?? rec.awards_won) as unknown[])
        .map((a) => String(a || '').trim())
        .filter(Boolean)
    : base.awardsWon;

  const currentGoal =
    typeof rec.currentGoal === 'string' && rec.currentGoal.trim()
      ? rec.currentGoal.trim()
      : typeof rec.current_goal === 'string' && rec.current_goal.trim()
        ? rec.current_goal.trim()
        : base.currentGoal;

  const summaryEquipmentIdeas =
    typeof rec.summaryEquipmentIdeas === 'string' && rec.summaryEquipmentIdeas.trim()
      ? rec.summaryEquipmentIdeas.trim()
      : base.summaryEquipmentIdeas;

  return {
    studioName,
    studioLevel,
    hqScaleLabel,
    headquarters,
    trackId: trackOpt.id,
    trackLabel:
      typeof rec.trackLabel === 'string' && rec.trackLabel.trim()
        ? rec.trackLabel.trim()
        : trackOpt.label,
    timeYear,
    timeMonth,
    timeWeek,
    timeLabel,
    fundsUsd,
    monthlyNetUsd,
    monthlyIncomeUsd,
    monthlyExpenseUsd,
    fame,
    fans,
    researchPoints,
    currentTrend,
    activeProject,
    equipment,
    unlockedIdeas,
    staffAndPartners,
    releasedWorks,
    marketRankings,
    awardsWon,
    currentGoal,
    ...(summaryEquipmentIdeas ? { summaryEquipmentIdeas } : {}),
  };
}

export function mergeMvuKairoStudioMeta(
  prev?: MvuKairoStudioMeta | null,
  incoming?: MvuKairoStudioMeta | null,
): MvuKairoStudioMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) return incoming ? sanitizeMvuKairoStudioMeta(incoming) : undefined;
  if (!incoming) return sanitizeMvuKairoStudioMeta(prev);

  // Merge Staff & Partners — NEVER auto-delete existing contacts/staff
  const staffMap = new Map<string, KairoStudioStaffMember>();
  for (const s of prev.staffAndPartners || []) {
    const key = normalizeKey(s.name);
    if (key) staffMap.set(key, { ...s });
  }
  for (const s of incoming.staffAndPartners || []) {
    const key = normalizeKey(s.name);
    if (!key) continue;
    const old = staffMap.get(key);
    staffMap.set(key, {
      ...(old || {}),
      ...s,
      role: s.role || old?.role || 'Thành viên',
      skillSummary: s.skillSummary || old?.skillSummary || 'Đa năng',
      note: s.note || old?.note,
    });
  }

  // Merge Equipment upgrades (preserve previously unlocked unless replaced by same name)
  const eqMap = new Map<string, KairoStudioEquipmentUpgrade>();
  for (const e of prev.equipment || []) {
    const key = normalizeKey(e.name);
    if (key) eqMap.set(key, { ...e });
  }
  for (const e of incoming.equipment || []) {
    const key = normalizeKey(e.name);
    if (!key) continue;
    const old = eqMap.get(key);
    eqMap.set(key, { ...(old || {}), ...e });
  }

  // Merge Unlocked Ideas (never lose researched ideas)
  const ideaMap = new Map<string, KairoStudioIdeaItem>();
  for (const idea of prev.unlockedIdeas || []) {
    const key = normalizeKey(idea.name);
    if (key) ideaMap.set(key, { ...idea });
  }
  for (const idea of incoming.unlockedIdeas || []) {
    const key = normalizeKey(idea.name);
    if (!key) continue;
    const old = ideaMap.get(key);
    ideaMap.set(key, {
      ...(old || {}),
      ...idea,
      level: Math.max(old?.level || 1, idea.level || 1),
    });
  }

  // Merge Released Works (never lose past works)
  const workMap = new Map<string, KairoStudioReleasedWork>();
  for (const w of prev.releasedWorks || []) {
    const key = normalizeKey(w.title);
    if (key) workMap.set(key, { ...w });
  }
  for (const w of incoming.releasedWorks || []) {
    const key = normalizeKey(w.title);
    if (!key) continue;
    const old = workMap.get(key);
    workMap.set(key, {
      ...(old || {}),
      ...w,
      revenueUsd: Math.max(old?.revenueUsd || 0, w.revenueUsd || 0),
      hallOfFame: Boolean(w.hallOfFame || old?.hallOfFame || w.totalScore >= 32),
    });
  }

  const awardsSet = new Set<string>([
    ...(prev.awardsWon || []),
    ...(incoming.awardsWon || []),
  ]);

  return {
    ...prev,
    ...incoming,
    equipment: Array.from(eqMap.values()),
    unlockedIdeas: Array.from(ideaMap.values()),
    staffAndPartners: Array.from(staffMap.values()),
    releasedWorks: Array.from(workMap.values()),
    awardsWon: Array.from(awardsSet),
    marketRankings:
      incoming.marketRankings && incoming.marketRankings.length > 0
        ? incoming.marketRankings
        : prev.marketRankings,
  };
}

function splitTopLevelCsv(text: string): string[] {
  const out: string[] = [];
  let current = '';
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(' || ch === '[' || ch === '（') depth += 1;
    else if (ch === ')' || ch === ']' || ch === '）') depth = Math.max(0, depth - 1);
    if ((ch === ',' || ch === ';' || ch === '·') && depth === 0 && ch !== '·') {
      const trimmed = current.trim();
      if (trimmed) out.push(trimmed);
      current = '';
      continue;
    }
    current += ch;
  }
  const tail = current.trim();
  if (tail) out.push(tail);
  return out;
}

/**
 * Parses the 6-line Kairo Studio plain-text HUD block directly from assistant text.
 */
export function extractKairoStudioHudFromText(
  text: string,
  prev?: MvuKairoStudioMeta | null,
  mcName?: string,
): MvuKairoStudioMeta | null {
  const source = String(text || '');
  const hasKairoHeader =
    /\[KAIRO\s*STUDIO/i.test(source) ||
    (/🏢\s*Studio\s*:/i.test(source) && /🎬\s*Dự\s*án\s*hiện\s*tại\s*:/i.test(source));
  if (!hasKairoHeader) return null;

  // Use the last HUD block in case multiple appear
  const headerMatches = Array.from(
    source.matchAll(/(?:🏢|🎬|🕹️)?\s*\[KAIRO\s*STUDIO[^\]]*\]|🏢\s*Studio\s*:/gi),
  );
  const startPos =
    headerMatches.length > 0
      ? headerMatches[headerMatches.length - 1].index ?? 0
      : 0;
  const hudSlice = source
    .slice(startPos)
    .split(/<mvu_state\b|<lk_choices\b/i)[0]
    .trim();

  const base = prev ? sanitizeMvuKairoStudioMeta(prev) : createDefaultKairoStudioMeta(undefined, mcName);
  const next: MvuKairoStudioMeta = {
    ...base,
    equipment: [...base.equipment],
    unlockedIdeas: [...base.unlockedIdeas],
    staffAndPartners: [...base.staffAndPartners],
    releasedWorks: [...base.releasedWorks],
    marketRankings: [...base.marketRankings],
    awardsWon: [...base.awardsWon],
  };

  let matchedLines = 0;

  // Line 1: 🏢 Studio: [Tên Studio] · Cấp [X] ([Quy mô trụ sở]) | 📅 Thời gian: Năm [Y] · Tháng [M] · Tuần [W]
  const lineStudio = hudSlice.match(/🏢\s*Studio\s*:\s*([^\n]+)/i)?.[1]?.trim();
  if (lineStudio) {
    matchedLines += 1;
    const [studioPart, timePart] = lineStudio.split(/\|\s*📅\s*Thời\s*gian\s*:/i);
    if (studioPart) {
      const sClean = studioPart.trim();
      const lvlMatch = sClean.match(/^(.*?)\s*[·•-]\s*Cấp\s*(\d+)(?:\s*\(([^)]+)\))?/i);
      if (lvlMatch) {
        if (lvlMatch[1]?.trim()) next.studioName = lvlMatch[1].trim();
        next.studioLevel = clampInt(lvlMatch[2], 1, 99, next.studioLevel);
        if (lvlMatch[3]?.trim()) next.hqScaleLabel = lvlMatch[3].trim();
      } else {
        const parenMatch = sClean.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
        if (parenMatch) {
          if (parenMatch[1]?.trim()) next.studioName = parenMatch[1].trim();
          if (parenMatch[2]?.trim()) next.hqScaleLabel = parenMatch[2].trim();
        } else if (sClean) {
          next.studioName = sClean;
        }
      }
    }
    if (timePart) {
      const tClean = timePart.trim();
      next.timeLabel = tClean;
      const yMatch = tClean.match(/Năm\s*(\d+)/i);
      const mMatch = tClean.match(/Tháng\s*(\d+)/i);
      const wMatch = tClean.match(/Tuần\s*(\d+)/i);
      if (yMatch) next.timeYear = clampInt(yMatch[1], 1, 999, next.timeYear);
      if (mMatch) next.timeMonth = clampInt(mMatch[1], 1, 12, next.timeMonth);
      if (wMatch) next.timeWeek = clampInt(wMatch[1], 1, 4, next.timeWeek);
    }
  }

  // Line 2: 💰 Tài chính: Quỹ [Số tiền] USD (Thu/Chi tháng: [+/-] USD) | ⭐ Danh tiếng: [Điểm] · Fan: [Số lượng]
  const lineFinance = hudSlice.match(/💰\s*Tài\s*chính\s*:\s*([^\n]+)/i)?.[1]?.trim();
  if (lineFinance) {
    matchedLines += 1;
    const [moneyPart, famePart] = lineFinance.split(/\|\s*⭐\s*Danh\s*tiếng\s*:/i);
    if (moneyPart) {
      const fundMatch = moneyPart.match(/Quỹ\s*([+-]?[\d.,]+\s*(?:k|m|b|triệu|tỷ|nghìn)?(?:\s*USD)?)/i)
        || moneyPart.match(/([+-]?[\d.,]+\s*(?:k|m|b)?\s*USD)/i);
      if (fundMatch) {
        next.fundsUsd = parseLooseMoneyUsd(fundMatch[1], next.fundsUsd);
      }
      const netMatch = moneyPart.match(
        /Thu\/Chi\s*tháng\s*:\s*([+-]?\s*[\d.,]+\s*(?:k|m|b|triệu|nghìn)?(?:\s*USD)?)/i,
      );
      if (netMatch) {
        next.monthlyNetUsd = parseLooseMoneyUsd(netMatch[1], next.monthlyNetUsd);
      }
    }
    if (famePart) {
      const fameNumMatch = famePart.match(/^[^\d]*([\d.,]+)/);
      if (fameNumMatch) {
        next.fame = parseLooseCount(fameNumMatch[1], next.fame);
      }
      const fanMatch = famePart.match(/Fan\s*:\s*([\d.,]+\s*(?:k|m|triệu|nghìn)?)/i);
      if (fanMatch) {
        next.fans = parseLooseCount(fanMatch[1], next.fans);
      }
    }
  }

  // Line 3: 🎬 Dự án hiện tại: [Tên tác phẩm] ([Thể loại + Chủ đề] · Tiến độ [X]%) | 📊 Chỉ số dự án: Vẽ/Đồ họa [X] · Kịch bản [X] · Âm thanh [X] · Sáng tạo [X]
  const lineProject = hudSlice.match(/🎬\s*Dự\s*án\s*hiện\s*tại\s*:\s*([^\n]+)/i)?.[1]?.trim();
  if (lineProject) {
    matchedLines += 1;
    const [projPart, statsPart] = lineProject.split(/\|\s*📊\s*Chỉ\s*số\s*dự\s*án\s*:/i);
    const pClean = (projPart || '').trim();
    if (/^(?:chưa\s*có|đang\s*nghỉ|không\s*có|trống|đang\s*lên\s*kế\s*hoạch\s*dự\s*án\s*mới)/i.test(pClean)) {
      next.activeProject = null;
    } else if (pClean) {
      const paren = pClean.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
      const projTitle = (paren ? paren[1] : pClean).trim();
      const projMeta = (paren ? paren[2] : '').trim();
      const progMatch = (projMeta || pClean).match(/Tiến\s*độ\s*(\d+)\s*%/i);
      const progressPct = progMatch
        ? clampInt(progMatch[1], 0, 100, next.activeProject?.progressPct ?? 0)
        : next.activeProject?.progressPct ?? 0;

      const metaWithoutProg = projMeta
        .replace(/[·•|,-]?\s*Tiến\s*độ\s*\d+\s*%/i, '')
        .trim();
      const comboParts = metaWithoutProg.split(/\s*\+\s*/);
      const genre = comboParts[0]?.trim() || next.activeProject?.genre || 'Đang xác định';
      const theme = comboParts[1]?.trim() || next.activeProject?.theme || 'Đang phát triển';

      const prevStats = next.activeProject?.stats || {
        artGraphics: 0,
        storyScript: 0,
        soundRhythm: 0,
        creativity: 0,
      };
      const stats: KairoStudioProjectStats = { ...prevStats };
      if (statsPart) {
        const artM = statsPart.match(/(?:Vẽ\/Đồ\s*họa|Đồ\s*họa|Nét\s*vẽ)\s*[: ]+(\d+)/i);
        const storyM = statsPart.match(/(?:Kịch\s*bản|Cốt\s*truyện)\s*[: ]+(\d+)/i);
        const soundM = statsPart.match(/(?:Âm\s*thanh|Nhịp\s*điệu)\s*[: ]+(\d+)/i);
        const creaM = statsPart.match(/(?:Sáng\s*tạo|Độ\s*sáng\s*tạo)\s*[: ]+(\d+)/i);
        if (artM) stats.artGraphics = clampInt(artM[1], 0, 9999, stats.artGraphics);
        if (storyM) stats.storyScript = clampInt(storyM[1], 0, 9999, stats.storyScript);
        if (soundM) stats.soundRhythm = clampInt(soundM[1], 0, 9999, stats.soundRhythm);
        if (creaM) stats.creativity = clampInt(creaM[1], 0, 9999, stats.creativity);
      }

      next.activeProject = {
        title: projTitle,
        medium:
          next.activeProject?.medium ||
          getKairoStudioTrackOption(next.trackId).mediumLabel,
        genre,
        theme,
        compatibility: next.activeProject?.compatibility || 'Tuyệt vời',
        phase:
          progressPct >= 100
            ? 'Phát Hành & Chấm Điểm'
            : progressPct >= 80
              ? 'Kiểm Thử & Hoàn Thiện'
              : progressPct > 0
                ? 'Sản Xuất & Chạy Deadline'
                : 'Lên Ý Tưởng',
        progressPct,
        stats,
        ...(next.activeProject?.platformOrPublisher
          ? { platformOrPublisher: next.activeProject.platformOrPublisher }
          : {}),
        ...(next.activeProject?.note ? { note: next.activeProject.note } : {}),
      };
    }
  }

  // Line 4: 🖥️ Thiết bị & Ý tưởng đã mở: ...
  const lineEquipIdeas = hudSlice
    .match(/🖥️?\s*Thiết\s*bị\s*&\s*Ý\s*tưởng\s*đã\s*mở\s*:\s*([^\n]+)/i)?.[1]
    ?.trim();
  if (lineEquipIdeas) {
    matchedLines += 1;
    next.summaryEquipmentIdeas = lineEquipIdeas;
    // Try splitting equipment part and ideas part if separated by `|` or `Ý tưởng:`
    const splitIdea = lineEquipIdeas.split(/\s*(?:\||·)?\s*(?:Ý\s*tưởng|Chủ\s*đề)\s*:\s*/i);
    if (splitIdea.length >= 2) {
      const equipRaw = splitIdea[0].replace(/^Thiết\s*bị\s*:\s*/i, '').trim();
      const ideasRaw = splitIdea[1].trim();
      if (equipRaw) {
        const eqMap = new Map(next.equipment.map((e) => [normalizeKey(e.name), e]));
        for (const token of splitTopLevelCsv(equipRaw)) {
          const clean = token.trim();
          if (!clean || /^(?:không|trống)$/i.test(clean)) continue;
          const k = normalizeKey(clean.replace(/\([^)]*\)/g, ''));
          if (k && !eqMap.has(k)) {
            const tierM = clean.match(/\((Cấp\s*\d+[^)]*)\)/i);
            eqMap.set(k, {
              name: clean.replace(/\s*\([^)]*\)\s*$/, '').trim() || clean,
              category: 'Trang bị Studio',
              tier: tierM ? tierM[1].trim() : 'Đã nâng cấp',
              bonus: 'Cập nhật từ HUD lượt hiện tại',
              status: 'Đang sử dụng',
            });
          }
        }
        next.equipment = Array.from(eqMap.values());
      }
      if (ideasRaw) {
        const ideaMap = new Map(next.unlockedIdeas.map((i) => [normalizeKey(i.name), i]));
        for (const token of splitTopLevelCsv(ideasRaw)) {
          const clean = token.trim();
          if (!clean || /^(?:chưa\s*có|trống)$/i.test(clean)) continue;
          const k = normalizeKey(clean);
          if (k && !ideaMap.has(k)) {
            ideaMap.set(k, {
              name: clean,
              kind: 'Chủ đề',
              source: 'Nghiên cứu thực tế',
              level: 1,
            });
          }
        }
        next.unlockedIdeas = Array.from(ideaMap.values());
      }
    }
  }

  // Line 5: 👥 Nhân sự chủ chốt: [Danh sách thành viên, vai trò, thể lực %]
  const lineStaff = hudSlice
    .match(/👥\s*Nhân\s*sự\s*chủ\s*chốt\s*:\s*([^\n]+)/i)?.[1]
    ?.trim();
  if (lineStaff) {
    matchedLines += 1;
    const staffMap = new Map(
      next.staffAndPartners.map((s) => [normalizeKey(s.name), { ...s }]),
    );
    for (const chunk of splitTopLevelCsv(lineStaff)) {
      const clean = chunk.trim();
      if (!clean || /^(?:chưa\s*có|trống|chỉ\s*có\s*1\s*mình)$/i.test(clean)) continue;
      // Pattern: Name (Role · Thể lực 85% · Aura) or Name - Role (85%)
      const m = clean.match(/^([^(–—-]+?)\s*(?:\(([^)]+)\)|[-–—]\s*(.+))$/);
      const name = (m ? m[1] : clean).trim();
      const detail = (m ? m[2] || m[3] || '' : '').trim();
      const k = normalizeKey(name);
      if (!k) continue;
      const stamM = detail.match(/(?:Thể\s*lực|Stamina|TL)?\s*(\d{1,3})\s*%/i);
      const staminaPct = stamM ? clampInt(stamM[1], 0, 100, 85) : undefined;
      const auraMatch = detail.match(/(Bùng\s*nổ[^·,;]*|Aura[^·,;]*|Hứng\s*khởi|Ổn\s*định|Căng\s*thẳng|Kiệt\s*sức)/i);
      const roleClean = detail
        .replace(/[·•,-]?\s*(?:Thể\s*lực|Stamina|TL)?\s*\d{1,3}\s*%/gi, '')
        .replace(/[·•,-]?\s*(?:Bùng\s*nổ[^·,;]*|Aura[^·,;]*|Hứng\s*khởi|Ổn\s*định|Căng\s*thẳng|Kiệt\s*sức)/gi, '')
        .trim();

      const existing = staffMap.get(k);
      if (existing) {
        staffMap.set(k, {
          ...existing,
          ...(roleClean ? { role: roleClean } : {}),
          ...(staminaPct !== undefined ? { staminaPct } : {}),
          ...(auraMatch ? { inspirationStatus: auraMatch[1].trim() } : {}),
        });
      } else {
        staffMap.set(k, {
          name,
          role: roleClean || 'Nhân sự / Đối tác',
          kind: normalizeStaffKind(roleClean),
          skillSummary: roleClean || 'Đồng hành cùng Studio',
          monthlySalaryUsd: 0,
          staminaPct: staminaPct ?? 85,
          inspirationStatus: auraMatch ? auraMatch[1].trim() : 'Ổn định',
        });
      }
    }
    next.staffAndPartners = Array.from(staffMap.values());
  }

  // Line 6: 🏆 Tác phẩm đã phát hành & Mục tiêu: ...
  const lineWorksGoal = hudSlice
    .match(/🏆\s*Tác\s*phẩm\s*đã\s*phát\s*hành\s*&\s*Mục\s*tiêu\s*:\s*([^\n]+)/i)?.[1]
    ?.trim();
  if (lineWorksGoal) {
    matchedLines += 1;
    const goalSplit = lineWorksGoal.split(/\s*(?:\||·)?\s*Mục\s*tiêu\s*:\s*/i);
    if (goalSplit.length >= 2 && goalSplit[1].trim()) {
      next.currentGoal = goalSplit[1].trim();
    } else if (/chưa\s*có\s*tác\s*phẩm/i.test(lineWorksGoal)) {
      const afterDash = lineWorksGoal.replace(/^.*?chưa\s*có\s*tác\s*phẩm[^·|-]*[·|-]?\s*/i, '').trim();
      if (afterDash) next.currentGoal = afterDash;
    }
    const worksText = goalSplit[0].trim();
    if (worksText && !/^chưa\s*có/i.test(worksText)) {
      const workMap = new Map(next.releasedWorks.map((w) => [normalizeKey(w.title), w]));
      for (const item of splitTopLevelCsv(worksText)) {
        const scoreM = item.match(/(\d{1,2})\s*\/\s*40/);
        if (!scoreM) continue;
        const title = item.replace(/\([^)]*\)/g, '').replace(/\d{1,2}\s*\/\s*40.*$/, '').trim();
        const k = normalizeKey(title);
        if (!k) continue;
        const totalScore = clampInt(scoreM[1], 0, 40, 28);
        const revM = item.match(/([\d.,]+\s*(?:k|m|triệu)?\s*USD)/i);
        const old = workMap.get(k);
        workMap.set(k, {
          title,
          medium: old?.medium || getKairoStudioTrackOption(next.trackId).mediumLabel,
          genreTheme: old?.genreTheme || '',
          releaseTime: old?.releaseTime || next.timeLabel,
          ...(old?.criticScores ? { criticScores: old.criticScores } : {}),
          totalScore,
          hallOfFame: totalScore >= 32,
          salesOrViews: old?.salesOrViews || 'Đã phát hành',
          revenueUsd: revM ? parseLooseMoneyUsd(revM[1], old?.revenueUsd ?? 0) : old?.revenueUsd ?? 0,
          ...(old?.awards ? { awards: old.awards } : {}),
          ...(old?.adaptations ? { adaptations: old.adaptations } : {}),
        });
      }
      next.releasedWorks = Array.from(workMap.values());
    }
  }

  // Keep player's own row in marketRankings synchronized
  if (next.marketRankings.length > 0) {
    next.marketRankings = next.marketRankings.map((r) =>
      r.isPlayer
        ? {
            ...r,
            studioOrWork: next.studioName,
            metric: `Danh tiếng ${next.fame} · ${formatKairoCompactNumber(next.fans)} fan`,
          }
        : r,
    );
  }

  return matchedLines > 0 ? next : null;
}

export function syncKairoStudioMvuFromText(
  text: string,
  prev?: MvuKairoStudioMeta | null,
  mcName?: string,
): MvuKairoStudioMeta | null {
  return extractKairoStudioHudFromText(text, prev, mcName);
}

export function resolveKairoStudioMetaForTurn(options: {
  turnText?: string | null;
  existingMeta?: MvuKairoStudioMeta | null;
  mcName?: string;
}): MvuKairoStudioMeta | null {
  const { turnText, existingMeta, mcName } = options;
  const fromHud = turnText
    ? extractKairoStudioHudFromText(turnText, existingMeta, mcName)
    : null;
  if (fromHud && existingMeta) {
    return mergeMvuKairoStudioMeta(existingMeta, fromHud) || fromHud;
  }
  return fromHud || existingMeta || null;
}

export function syncKairoStudioSnapshotFromMeta(
  meta: MvuKairoStudioMeta,
  baseSnapshot?: MvuSnapshot | null,
  mcName?: string,
): MvuSnapshot {
  const cleanMeta = sanitizeMvuKairoStudioMeta(meta);
  const founderName =
    (mcName || '').trim() ||
    cleanMeta.staffAndPartners[0]?.name ||
    baseSnapshot?.destiny?.name ||
    'Sáng lập viên';

  const baseDestiny = baseSnapshot?.destiny || {
    name: founderName,
    realm: `${cleanMeta.studioName} · Cấp ${cleanMeta.studioLevel}`,
    title: cleanMeta.trackLabel,
    aptitude: cleanMeta.hqScaleLabel,
    fortune: cleanMeta.timeLabel,
    location: cleanMeta.headquarters,
  };

  return {
    ...(baseSnapshot || {}),
    destiny: {
      ...baseDestiny,
      name: founderName,
      realm: `${cleanMeta.studioName} · Cấp ${cleanMeta.studioLevel}`,
      title: `${cleanMeta.trackLabel} · ${cleanMeta.hqScaleLabel}`,
      aptitude: cleanMeta.hqScaleLabel,
      fortune: cleanMeta.timeLabel,
      location: cleanMeta.headquarters,
    },
    vitals: {
      ...(baseSnapshot?.vitals || {}),
      hp: {
        current: cleanMeta.staffAndPartners[0]?.staminaPct ?? 100,
        max: 100,
        label: 'Thể lực',
      },
      condition: cleanMeta.staffAndPartners[0]?.inspirationStatus || 'Hứng khởi',
      currency: formatKairoUsd(cleanMeta.fundsUsd),
      reputation: `Danh tiếng ${cleanMeta.fame} · ${formatKairoCompactNumber(cleanMeta.fans)} fan`,
    },
    techniques: cleanMeta.unlockedIdeas.map((idea) => ({
      name: idea.name,
      category: idea.kind,
      mastery: `Lv.${idea.level || 1}`,
      description: idea.source || 'Ý tưởng đã nghiên cứu mở khóa',
    })),
    inventory: cleanMeta.equipment.map((eq) => ({
      name: eq.name,
      category: eq.category,
      quality: eq.tier,
      quantity: '1',
      effect: `${eq.tier} · ${eq.bonus}`,
    })),
    relations: cleanMeta.staffAndPartners.map((s) => ({
      name: s.name,
      kind: s.kind,
      realm: s.role,
      affinity: typeof s.affinity === 'number' ? s.affinity : 60,
      attitude: s.inspirationStatus,
      statusNote: `${s.role} · Thể lực ${s.staminaPct}%${s.monthlySalaryUsd > 0 ? ` · Lương ${formatKairoUsd(s.monthlySalaryUsd)}/tháng` : ''}`,
    })),
    kairoStudio: cleanMeta,
  };
}

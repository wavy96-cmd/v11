import { useMemo, useState } from 'react';
import {
  BookMarked,
  Briefcase,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CreditCard,
  Eye,
  GraduationCap,
  IdCard,
  Layers,
  ShieldCheck,
  User,
} from 'lucide-react';
import type {
  DifferentLifeAcademicTierId,
  DifferentLifeProfile,
  DifferentLifeStage,
  DifferentLifeStartMode,
} from '../types/ark';
import {
  computeAgeFromBirthDate,
  DIFFERENT_LIFE_ACADEMIC_TIERS,
  DIFFERENT_LIFE_ECONOMY_TIERS,
  DIFFERENT_LIFE_INDUSTRY_DLCS,
  DIFFERENT_LIFE_SCHOOL_DLCS,
  DIFFERENT_LIFE_STAGES,
  DIFFERENT_LIFE_START_MODES,
  DIFFERENT_LIFE_TOTAL_LORE_COUNT,
  generateStudentOrSocialId,
  getTransferChannelOptionsByYear,
} from '../data/differentLifeBuiltInLorebook';

interface DifferentLifeSetupFormProps {
  profile: DifferentLifeProfile;
  activeLoreCount: number;
  onChange: (next: DifferentLifeProfile) => void;
  onOpenLorebook: () => void;
}

const STEP_LABELS = [
  { id: 1, title: 'Hướng & Niên đại' },
  { id: 2, title: 'Hồ sơ & Đơn vị' },
  { id: 3, title: 'Tài chính & DLC' },
  { id: 4, title: 'Thẻ định danh' },
] as const;

const YEARS_2004_2030 = Array.from({ length: 27 }, (_, i) => 2004 + i);

function buildDefaultBirthDate(startYear: number, targetAge: number): string {
  const birthYear = Math.max(1975, Math.min(2018, startYear - targetAge));
  return `${birthYear}-06-15`;
}

export function DifferentLifeSetupForm({
  profile,
  activeLoreCount,
  onChange,
  onOpenLorebook,
}: DifferentLifeSetupFormProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [dlcExpanded, setDlcExpanded] = useState(false);

  const patch = (partial: Partial<DifferentLifeProfile>) => {
    onChange({ ...profile, ...partial });
  };

  const transferOptions = useMemo(
    () => getTransferChannelOptionsByYear(profile.startYear, profile.lifeStage),
    [profile.startYear, profile.lifeStage],
  );

  const computedAge = useMemo(
    () =>
      computeAgeFromBirthDate(
        profile.birthDate,
        `${profile.startYear}-${String(profile.startMonth).padStart(2, '0')}-${String(profile.startDay).padStart(2, '0')}`,
        profile.startYear,
      ) ?? 18,
    [profile.birthDate, profile.startYear, profile.startMonth, profile.startDay],
  );

  const isWorkOrEntStage =
    profile.lifeStage === 'Công sở' ||
    profile.lifeStage === 'Giải trí nội địa' ||
    profile.lifeStage === 'Giải trí Hàn';

  const cardKind: 'student' | 'bhxh' =
    profile.startMode === 'custom' || isWorkOrEntStage ? 'bhxh' : 'student';

  const handleSelectStartMode = (mode: DifferentLifeStartMode) => {
    const meta =
      DIFFERENT_LIFE_START_MODES.find((m) => m.id === mode) ||
      DIFFERENT_LIFE_START_MODES[1];
    const nextStage = meta.defaultStage;
    const nextBirth = buildDefaultBirthDate(profile.startYear, meta.defaultAge);
    const channels = getTransferChannelOptionsByYear(profile.startYear, nextStage);
    const nextCardId = generateStudentOrSocialId(meta.cardKind, profile.startYear);

    patch({
      startMode: mode,
      lifeStage: nextStage,
      schoolOrCompany: meta.defaultSchoolOrCompany,
      majorOrRole: meta.defaultMajorOrRole,
      gradeOrRank: meta.defaultGradeOrRank,
      birthDate: nextBirth,
      studentOrSocialId: nextCardId,
      cardKind: meta.cardKind,
      transferChannel: channels.includes(profile.transferChannel)
        ? profile.transferChannel
        : channels[0],
      koreanHighSchoolMode: nextStage === 'Cấp ba' ? profile.koreanHighSchoolMode : 'none',
    });
  };

  const handleSelectStage = (stage: DifferentLifeStage) => {
    const channels = getTransferChannelOptionsByYear(profile.startYear, stage);
    const nextKind: 'student' | 'bhxh' =
      stage === 'Công sở' ||
      stage === 'Giải trí nội địa' ||
      stage === 'Giải trí Hàn' ||
      profile.startMode === 'custom'
        ? 'bhxh'
        : 'student';

    const defaultByStage: Record<
      DifferentLifeStage,
      { unit: string; role: string; rank: string; age: number; nat: string }
    > = {
      'Cấp ba': {
        unit: 'Trường THPT Trọng Điểm Thành Phố',
        role: 'Khối Tự nhiên / Xã hội',
        rank: 'Lớp 10 · Học kỳ 1',
        age: 15,
        nat: 'Trung Quốc',
      },
      'Đại học': {
        unit: 'Đại học Trọng Điểm Quốc Gia',
        role: 'Kinh tế & Quản trị',
        rank: 'Năm nhất · Học kỳ 1',
        age: 18,
        nat: 'Trung Quốc',
      },
      'Thạc sĩ': {
        unit: 'Viện Nghiên Cứu Sau Đại Học',
        role: 'Khoa học Máy tính / Tài chính',
        rank: 'Cao học năm 1',
        age: 22,
        nat: 'Trung Quốc',
      },
      'Công sở': {
        unit: 'Công ty Công nghệ & Truyền thông',
        role: 'Chuyên viên vận hành',
        rank: 'Nhân viên chính thức (P5)',
        age: 24,
        nat: 'Trung Quốc',
      },
      'Giải trí nội địa': {
        unit: 'Công ty Truyền thông Giải trí Tinh Diệu',
        role: 'Diễn viên / Nghệ sĩ mới ký hợp đồng',
        rank: 'Tân binh tuyến 18',
        age: 20,
        nat: 'Trung Quốc',
      },
      'Giải trí Hàn': {
        unit: 'Công ty Giải trí Seoul (Thực tập sinh)',
        role: 'Thực tập sinh Idol / Diễn viên',
        rank: 'Thực tập sinh lớp A',
        age: 18,
        nat: 'Hàn Quốc / Trung Quốc',
      },
    };
    const d = defaultByStage[stage];
    patch({
      lifeStage: stage,
      schoolOrCompany: d.unit,
      majorOrRole: d.role,
      gradeOrRank: d.rank,
      nationality: d.nat,
      birthDate: buildDefaultBirthDate(profile.startYear, d.age),
      studentOrSocialId: generateStudentOrSocialId(nextKind, profile.startYear),
      cardKind: nextKind,
      transferChannel: channels[0],
      koreanHighSchoolMode: stage === 'Cấp ba' ? profile.koreanHighSchoolMode : 'none',
    });
  };

  const handleSelectYear = (year: number) => {
    const safeYear = Math.max(2004, Math.min(2030, year));
    const channels = getTransferChannelOptionsByYear(safeYear, profile.lifeStage);
    const nextBirth = buildDefaultBirthDate(safeYear, computedAge);
    patch({
      startYear: safeYear,
      birthDate: nextBirth,
      studentOrSocialId: generateStudentOrSocialId(cardKind, safeYear),
      cardKind,
      transferChannel: channels.includes(profile.transferChannel)
        ? profile.transferChannel
        : channels[0],
    });
  };

  const handleSelectAcademicTier = (tierId: DifferentLifeAcademicTierId) => {
    const tier =
      DIFFERENT_LIFE_ACADEMIC_TIERS.find((t) => t.id === tierId) ||
      DIFFERENT_LIFE_ACADEMIC_TIERS[2];
    patch({
      academicTier: tier.id,
      academicScore: tier.score,
    });
  };

  const handleSelectEconomy = (label: string) => {
    const econ = DIFFERENT_LIFE_ECONOMY_TIERS.find((e) => e.label === label);
    if (!econ) return;
    patch({
      familyEconomy: econ.label,
      monthlyAllowance: econ.monthlyAllowance,
      startingCash: econ.startingCash,
    });
  };

  const toggleDlc = (
    field: 'enabledIndustryDlcs' | 'enabledSchoolDlcs',
    code: string,
  ) => {
    const current = profile[field] || [];
    const next = current.includes(code)
      ? current.filter((c) => c !== code)
      : [...current, code];
    patch({ [field]: next });
  };

  const selectedStageMeta =
    DIFFERENT_LIFE_STAGES.find((s) => s.id === profile.lifeStage) ||
    DIFFERENT_LIFE_STAGES[1];

  const selectedTierMeta =
    DIFFERENT_LIFE_ACADEMIC_TIERS.find((t) => t.id === profile.academicTier) ||
    DIFFERENT_LIFE_ACADEMIC_TIERS[2];

  const totalSelectedDlcs =
    (profile.enabledIndustryDlcs?.length || 0) +
    (profile.enabledSchoolDlcs?.length || 0);

  return (
    <div className="mt-3 rounded-xl bg-[#0d1424]/95 ring-1 ring-inset ring-sky-400/25 overflow-hidden">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-gradient-to-r from-sky-500/12 via-indigo-500/8 to-transparent px-3.5 py-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-100">
            <GraduationCap className="h-4 w-4 shrink-0 text-sky-300" />
            <span>Hồ Sơ Nhập Học · Cuộc Đời Khác Biệt v1.4</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-300/85">
            Đang nạp {activeLoreCount}/{DIFFERENT_LIFE_TOTAL_LORE_COUNT} mục Lorebook (Khu A · {selectedStageMeta.zoneLabel}
            {profile.enableObservationZoneG ? ' · Khu G01' : ''}
            {totalSelectedDlcs > 0 ? ` · +${totalSelectedDlcs} DLC` : ''})
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenLorebook}
          className="inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-lg bg-sky-500/16 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 transition-colors hover:bg-sky-500/26 whitespace-nowrap"
        >
          <BookMarked className="h-3.5 w-3.5" />
          <span>Xem Lorebook</span>
        </button>
      </div>

      {/* 4-Step Segmented Navigation */}
      <div className="grid grid-cols-4 border-b border-white/[0.07] bg-white/[0.02]">
        {STEP_LABELS.map((s) => {
          const active = step === s.id;
          const completed = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex items-center justify-center gap-1.5 px-2 py-2.5 text-[11px] font-medium transition-colors border-b-2 ${
                active
                  ? 'border-sky-400 bg-sky-500/10 text-sky-100 font-semibold'
                  : completed
                    ? 'border-transparent text-emerald-300/90 hover:bg-white/[0.03]'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
              }`}
            >
              <span
                className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-bold tabular-nums ${
                  active
                    ? 'bg-sky-400 text-slate-950'
                    : completed
                      ? 'bg-emerald-500/25 text-emerald-200'
                      : 'bg-white/[0.07] text-slate-400'
                }`}
              >
                {completed ? <Check className="h-2.5 w-2.5" /> : s.id}
              </span>
              <span className="truncate">{s.title}</span>
            </button>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="p-3.5 space-y-3.5">
        {/* STEP 1: START MODE & ERA */}
        {step === 1 && (
          <div className="space-y-3.5">
            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                1. Chọn hướng khởi đầu (4 chế độ)
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {DIFFERENT_LIFE_START_MODES.map((m) => {
                  const selected = profile.startMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectStartMode(m.id)}
                      className={`rounded-xl p-3 text-left transition-all ring-1 ring-inset ${
                        selected
                          ? 'bg-sky-500/14 ring-sky-400/55 text-white'
                          : 'bg-white/[0.025] ring-white/[0.08] text-slate-200 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{m.label}</span>
                        <span className="text-[10px] font-medium text-sky-300/90">
                          {m.cardKind === 'bhxh' ? 'Thẻ BHXH' : 'Thẻ Sinh Viên'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        {m.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {profile.startMode === 'custom' && (
              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Chọn Giai đoạn cuộc đời (tự kích hoạt Khu Lorebook)
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {DIFFERENT_LIFE_STAGES.map((st) => {
                    const selected = profile.lifeStage === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleSelectStage(st.id)}
                        className={`rounded-lg p-2.5 text-left transition-all ring-1 ring-inset ${
                          selected
                            ? 'bg-indigo-500/18 ring-indigo-400/55 text-white'
                            : 'bg-white/[0.02] ring-white/[0.08] text-slate-300 hover:bg-white/[0.05]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-semibold">{st.id}</span>
                          <span className="text-[10px] text-indigo-300/85 tabular-nums">
                            {st.zoneLabel}
                          </span>
                        </div>
                        <div className="mt-1 text-[10px] leading-snug text-slate-400 line-clamp-2">
                          {st.summary}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {profile.lifeStage === 'Cấp ba' && (
              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Phân hệ Trường Cấp Ba
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    {
                      id: 'none' as const,
                      label: 'THPT Nội địa (Khu B01)',
                      desc: 'Kỳ thi Cao khảo / THPT chuẩn Trung Quốc',
                    },
                    {
                      id: 'seoul' as const,
                      label: 'THPT Seoul (Khu B02)',
                      desc: 'CSAT Hàn Quốc, học viện Hagwon & phân tầng trường',
                    },
                    {
                      id: 'art_school' as const,
                      label: 'THPT Nghệ thuật Seoul (Khu B03)',
                      desc: 'SOPA / Hanlim, thực tập sinh Idol & ngành biểu diễn',
                    },
                  ].map((opt) => {
                    const active = profile.koreanHighSchoolMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          patch({
                            koreanHighSchoolMode: opt.id,
                            ...(opt.id === 'seoul'
                              ? {
                                  schoolOrCompany: 'Trường THPT Trọng Điểm Seoul',
                                  nationality: 'Hàn Quốc / Trung Quốc',
                                }
                              : opt.id === 'art_school'
                                ? {
                                    schoolOrCompany:
                                      'Trường THPT Nghệ thuật Biểu diễn Seoul (SOPA)',
                                    majorOrRole: 'Khoa Âm nhạc thực hành / Biểu diễn',
                                    nationality: 'Hàn Quốc / Trung Quốc',
                                  }
                                : {
                                    schoolOrCompany: 'Trường THPT Trọng Điểm Thành Phố',
                                    nationality: 'Trung Quốc',
                                  }),
                          })
                        }
                        className={`rounded-lg p-2.5 text-left ring-1 ring-inset transition-colors ${
                          active
                            ? 'bg-sky-500/15 ring-sky-400/50 text-sky-50'
                            : 'bg-white/[0.02] ring-white/[0.08] text-slate-300 hover:bg-white/[0.05]'
                        }`}
                      >
                        <div className="text-[11px] font-semibold">{opt.label}</div>
                        <div className="mt-0.5 text-[10px] text-slate-400">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Era Selector 2004-2030 */}
            <div className="rounded-xl bg-white/[0.02] p-3 ring-1 ring-inset ring-white/[0.07]">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  <Calendar className="h-3.5 w-3.5 text-sky-300" />
                  2. Mốc niên đại khởi đầu (2004 – 2030)
                </span>
                <span className="text-[11px] font-medium text-sky-200 tabular-nums">
                  Ngày {profile.startDay}/{profile.startMonth}/{profile.startYear}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="block">
                  <span className="text-[10px] text-slate-400">Năm (2004–2030)</span>
                  <select
                    value={profile.startYear}
                    onChange={(e) => handleSelectYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400 tabular-nums"
                  >
                    {YEARS_2004_2030.map((yr) => (
                      <option key={yr} value={yr}>
                        Năm {yr}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[10px] text-slate-400">Tháng</span>
                  <select
                    value={profile.startMonth}
                    onChange={(e) =>
                      patch({ startMonth: Math.max(1, Math.min(12, Number(e.target.value))) })
                    }
                    className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400 tabular-nums"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((mo) => (
                      <option key={mo} value={mo}>
                        Tháng {mo}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[10px] text-slate-400">Ngày</span>
                  <select
                    value={profile.startDay}
                    onChange={(e) =>
                      patch({ startDay: Math.max(1, Math.min(28, Number(e.target.value))) })
                    }
                    className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400 tabular-nums"
                  >
                    {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        Ngày {d}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="mt-2 text-[11px] text-slate-400">
                Công nghệ & thanh toán năm {profile.startYear}:{' '}
                <span className="text-slate-200">{transferOptions[0]}</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: PERSONAL PROFILE & INSTITUTION */}
        {step === 2 && (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              <User className="h-3.5 w-3.5 text-sky-300" />
              <span>Hồ sơ cá nhân</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <label className="block">
                <span className="text-[10px] text-slate-400">Họ và tên</span>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => patch({ fullName: e.target.value })}
                  placeholder="VD: Trần Mặc"
                  className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400"
                />
              </label>

              <div>
                <span className="text-[10px] text-slate-400">Giới tính</span>
                <div className="mt-1 grid grid-cols-2 gap-1.5">
                  {(['Nam', 'Nữ'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => patch({ gender: g })}
                      className={`rounded-lg py-2 text-xs font-medium ring-1 ring-inset transition-colors ${
                        profile.gender === g
                          ? 'bg-sky-500/20 text-sky-100 ring-sky-400/50'
                          : 'bg-[#0b1020] text-slate-400 ring-white/[0.1] hover:text-slate-200'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Ngày sinh (YYYY-MM-DD)</span>
                  <span className="text-sky-300 tabular-nums">{computedAge} tuổi</span>
                </span>
                <input
                  type="text"
                  value={profile.birthDate}
                  onChange={(e) => patch({ birthDate: e.target.value })}
                  placeholder="2006-06-15"
                  className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400 tabular-nums"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="block">
                <span className="text-[10px] text-slate-400">Nguyên quán / Thành phố</span>
                <input
                  type="text"
                  value={profile.hometown}
                  onChange={(e) => patch({ hometown: e.target.value })}
                  placeholder="VD: Giang Tô · Nam Kinh"
                  className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400"
                />
              </label>
              <label className="block">
                <span className="text-[10px] text-slate-400">Quốc tịch</span>
                <input
                  type="text"
                  value={profile.nationality}
                  onChange={(e) => patch({ nationality: e.target.value })}
                  placeholder="VD: Trung Quốc / Hàn Quốc / Việt Nam"
                  className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-[10px] text-slate-400">Ngoại hình & Khí chất</span>
              <input
                type="text"
                value={profile.appearance}
                onChange={(e) => patch({ appearance: e.target.value })}
                placeholder="VD: Gọn gàng, sáng sủa, ánh mắt bình tĩnh"
                className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400"
              />
            </label>

            <div className="pt-1 border-t border-white/[0.07]">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                {isWorkOrEntStage ? (
                  <Briefcase className="h-3.5 w-3.5 text-sky-300" />
                ) : (
                  <Building2 className="h-3.5 w-3.5 text-sky-300" />
                )}
                <span>
                  {isWorkOrEntStage
                    ? 'Đơn vị công tác / Công ty quản lý'
                    : 'Trường học & Chuyên ngành'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <label className="block">
                  <span className="text-[10px] text-slate-400">
                    {isWorkOrEntStage ? 'Công ty / Tổ chức' : 'Tên trường'}
                  </span>
                  <input
                    type="text"
                    value={profile.schoolOrCompany}
                    onChange={(e) => patch({ schoolOrCompany: e.target.value })}
                    className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] text-slate-400">
                    {isWorkOrEntStage ? 'Vị trí / Nghề nghiệp' : 'Chuyên ngành / Khối'}
                  </span>
                  <input
                    type="text"
                    value={profile.majorOrRole}
                    onChange={(e) => patch({ majorOrRole: e.target.value })}
                    className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] text-slate-400">
                    {isWorkOrEntStage ? 'Cấp bậc / Thứ hạng' : 'Khối lớp / Niên khóa'}
                  </span>
                  <input
                    type="text"
                    value={profile.gradeOrRank}
                    onChange={(e) => patch({ gradeOrRank: e.target.value })}
                    className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: ACADEMICS, FINANCE & DLC */}
        {step === 3 && (
          <div className="space-y-3.5">
            {/* Academic Tier */}
            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                1. Nền tảng học lực & Tư chất
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {DIFFERENT_LIFE_ACADEMIC_TIERS.map((tier) => {
                  const active = profile.academicTier === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => handleSelectAcademicTier(tier.id)}
                      className={`rounded-lg p-2.5 text-left ring-1 ring-inset transition-colors ${
                        active
                          ? 'bg-sky-500/16 ring-sky-400/55 text-white'
                          : 'bg-white/[0.02] ring-white/[0.08] text-slate-300 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold">{tier.label}</span>
                        <span className="text-xs font-bold text-sky-300 tabular-nums">
                          {tier.score}
                        </span>
                      </div>
                      <div className="mt-1 text-[10px] leading-snug text-slate-400">
                        {tier.summary}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Family Economy & Transfer Channel */}
            <div className="rounded-xl bg-white/[0.02] p-3 ring-1 ring-inset ring-white/[0.07] space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                <CreditCard className="h-3.5 w-3.5 text-emerald-300" />
                <span>2. Kinh tế gia đình & Kênh chuyển tiền ({profile.startYear})</span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                {DIFFERENT_LIFE_ECONOMY_TIERS.map((ec) => {
                  const active = profile.familyEconomy === ec.label;
                  return (
                    <button
                      key={ec.label}
                      type="button"
                      onClick={() => handleSelectEconomy(ec.label)}
                      className={`rounded-lg px-2 py-2 text-center text-[11px] font-medium ring-1 ring-inset transition-colors ${
                        active
                          ? 'bg-emerald-500/18 ring-emerald-400/50 text-emerald-100'
                          : 'bg-[#0b1020] ring-white/[0.08] text-slate-300 hover:bg-white/[0.04]'
                      }`}
                    >
                      {ec.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <label className="block">
                  <span className="text-[10px] text-slate-400">Chu cấp gia đình / tháng (¥)</span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={profile.monthlyAllowance}
                    onChange={(e) =>
                      patch({ monthlyAllowance: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-emerald-400 tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] text-slate-400">Tiền mặt khởi đầu (¥)</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={profile.startingCash}
                    onChange={(e) =>
                      patch({ startingCash: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-emerald-400 tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] text-slate-400">
                    Kênh chuyển tiền năm {profile.startYear}
                  </span>
                  <select
                    value={
                      transferOptions.includes(profile.transferChannel)
                        ? profile.transferChannel
                        : transferOptions[0]
                    }
                    onChange={(e) => patch({ transferChannel: e.target.value })}
                    className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-emerald-400"
                  >
                    {transferOptions.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* Physical & Mental Status */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="block">
                <span className="text-[10px] text-slate-400">Trạng thái cơ thể</span>
                <input
                  type="text"
                  value={profile.physiqueStatus}
                  onChange={(e) => patch({ physiqueStatus: e.target.value })}
                  className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400"
                />
              </label>
              <label className="block">
                <span className="text-[10px] text-slate-400">Trạng thái tâm lý</span>
                <input
                  type="text"
                  value={profile.mentalStatus}
                  onChange={(e) => patch({ mentalStatus: e.target.value })}
                  className="mt-1 w-full rounded-lg bg-[#0b1020] px-2.5 py-2 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.12] focus:outline-none focus:ring-sky-400"
                />
              </label>
            </div>

            {/* Optional Zone G01 Observer Toggle + DLC Selector */}
            <div className="rounded-xl bg-white/[0.02] p-3 ring-1 ring-inset ring-white/[0.07] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Eye className="h-3.5 w-3.5 text-amber-300" />
                  <div>
                    <div className="text-xs font-semibold text-slate-100">
                      Khu G01 — Tuyến Quan Sát (Chế độ Quan sát viên)
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Quan sát cuộc sống & biến động nhân vật tự vận hành không bắt buộc nhập vai chủ động
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    patch({ enableObservationZoneG: !profile.enableObservationZoneG })
                  }
                  className={`min-h-[28px] rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-colors ${
                    profile.enableObservationZoneG
                      ? 'bg-amber-500/20 text-amber-100 ring-amber-400/50'
                      : 'bg-white/[0.04] text-slate-400 ring-white/[0.1] hover:text-slate-200'
                  }`}
                >
                  {profile.enableObservationZoneG ? 'Đang bật G01' : 'Tắt'}
                </button>
              </div>

              <div className="border-t border-white/[0.06] pt-2">
                <button
                  type="button"
                  onClick={() => setDlcExpanded((v) => !v)}
                  className="flex w-full items-center justify-between text-left text-xs font-medium text-sky-200 hover:text-sky-100"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5" />
                    Gói DLC Ngành nghề (F01–F27) &amp; Trường đặc biệt (H01–H02)
                    {totalSelectedDlcs > 0 && (
                      <span className="text-[11px] text-emerald-300 tabular-nums">
                        · Đã chọn {totalSelectedDlcs}
                      </span>
                    )}
                  </span>
                  {dlcExpanded ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </button>

                {dlcExpanded && (
                  <div className="mt-2.5 space-y-3">
                    <div>
                      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        DLC Ngành nghề (Khu F01–F27)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 max-h-48 overflow-y-auto pr-1">
                        {DIFFERENT_LIFE_INDUSTRY_DLCS.map((dlc) => {
                          const on = (profile.enabledIndustryDlcs || []).includes(
                            dlc.id,
                          );
                          return (
                            <button
                              key={dlc.id}
                              type="button"
                              onClick={() => toggleDlc('enabledIndustryDlcs', dlc.id)}
                              className={`flex items-center justify-between gap-1 rounded-md px-2 py-1.5 text-left text-[11px] ring-1 ring-inset transition-colors ${
                                on
                                  ? 'bg-sky-500/18 text-sky-100 ring-sky-400/50'
                                  : 'bg-[#0b1020] text-slate-300 ring-white/[0.08] hover:bg-white/[0.04]'
                              }`}
                            >
                              <span className="truncate">{dlc.label}</span>
                              <span className="text-[9px] text-slate-400 shrink-0 tabular-nums">
                                {dlc.zone}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        DLC Trường học đặc biệt (Khu H01–H02)
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {DIFFERENT_LIFE_SCHOOL_DLCS.map((sc) => {
                          const on = (profile.enabledSchoolDlcs || []).includes(
                            sc.id,
                          );
                          return (
                            <button
                              key={sc.id}
                              type="button"
                              onClick={() => toggleDlc('enabledSchoolDlcs', sc.id)}
                              className={`flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[11px] ring-1 ring-inset transition-colors ${
                                on
                                  ? 'bg-indigo-500/20 text-indigo-100 ring-indigo-400/50'
                                  : 'bg-[#0b1020] text-slate-300 ring-white/[0.08] hover:bg-white/[0.04]'
                              }`}
                            >
                              <span className="truncate">{sc.label}</span>
                              <span className="text-[9px] text-slate-400 shrink-0 tabular-nums">
                                {sc.zone}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: LIVE ID CARD (THẺ SINH VIÊN / THẺ BHXH) */}
        {step === 4 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                <IdCard className="h-3.5 w-3.5 text-sky-300" />
                <span>
                  {cardKind === 'bhxh'
                    ? 'Xem trước Thẻ Bảo Hiểm Xã Hội & Hồ Sơ Công Tác'
                    : 'Xem trước Thẻ Sinh Viên / Học Sinh Nhập Học'}
                </span>
              </div>
              <span className="text-[11px] text-emerald-300 inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                Sẵn sàng khởi tạo
              </span>
            </div>

            {/* Clean Editorial ID Card */}
            <div
              className={`rounded-xl p-4 ring-1 ring-inset ${
                cardKind === 'bhxh'
                  ? 'bg-gradient-to-br from-[#102033] via-[#0d1729] to-[#0a101d] ring-emerald-400/35'
                  : 'bg-gradient-to-br from-[#111d38] via-[#0e162b] to-[#0a101e] ring-sky-400/35'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/[0.08] pb-3">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-sky-300/90">
                    {cardKind === 'bhxh'
                      ? 'THẺ BẢO HIỂM XÃ HỘI · HỒ SƠ NHÂN SỰ'
                      : 'THẺ SINH VIÊN · HỒ SƠ NHẬP HỌC'}
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-white">
                    {profile.schoolOrCompany || 'Đơn vị khởi đầu'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    {cardKind === 'bhxh' ? 'Mã số BHXH' : 'Mã số học tịch'}
                  </div>
                  <div className="font-mono text-xs font-semibold text-sky-200 tabular-nums">
                    {profile.studentOrSocialId}
                  </div>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs sm:grid-cols-3">
                <div>
                  <div className="text-[10px] text-slate-400">Họ và tên</div>
                  <div className="font-semibold text-white">
                    {profile.fullName || 'Trần Mặc'}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Giới tính · Tuổi</div>
                  <div className="font-medium text-slate-100 tabular-nums">
                    {profile.gender} · {computedAge} tuổi
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Ngày sinh</div>
                  <div className="font-medium text-slate-100 tabular-nums">
                    {profile.birthDate}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Giai đoạn · Niên đại</div>
                  <div className="font-medium text-sky-200 tabular-nums">
                    {profile.lifeStage} · {profile.startYear}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">
                    {isWorkOrEntStage ? 'Vị trí / Cấp bậc' : 'Chuyên ngành / Khối'}
                  </div>
                  <div className="font-medium text-slate-100">
                    {profile.majorOrRole} · {profile.gradeOrRank}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Học lực · Kinh tế</div>
                  <div className="font-medium text-slate-100 tabular-nums">
                    {selectedTierMeta.label} ({profile.academicScore}) · {profile.familyEconomy}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5 text-[11px] text-slate-300">
                <span className="tabular-nums">
                  Số dư khởi đầu:{' '}
                  <strong className="text-emerald-300">
                    {profile.startingCash.toLocaleString('vi-VN')} ¥
                  </strong>
                  {profile.monthlyAllowance > 0
                    ? ` · Chu cấp ${profile.monthlyAllowance.toLocaleString('vi-VN')} ¥/tháng`
                    : ' · Tự lập'}
                </span>
                <span className="text-slate-400">
                  Kênh: <span className="text-slate-200">{profile.transferChannel}</span>
                </span>
              </div>
            </div>

            <div className="text-[11px] leading-relaxed text-slate-400">
              Khi bấm <strong className="text-slate-200">Khởi tạo thế giới</strong> bên dưới, hồ sơ nhập học này sẽ được gửi làm lượt mở màn để AI dựng cảnh ngày{' '}
              <span className="text-slate-200 tabular-nums">
                {profile.startDay}/{profile.startMonth}/{profile.startYear}
              </span>{' '}
              khớp đúng bối cảnh lịch sử, công nghệ, tiền tệ và hệ thống MVU v1.4.
            </div>
          </div>
        )}

        {/* Stepper Footer Controls */}
        <div className="flex items-center justify-between border-t border-white/[0.07] pt-3">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-white/[0.04] px-3 text-xs font-medium text-slate-200 ring-1 ring-inset ring-white/[0.09] transition-colors hover:bg-white/[0.08] disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Bước trước</span>
          </button>

          <span className="text-[11px] text-slate-400 tabular-nums">
            Bước {step} / 4
          </span>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s))}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-sky-500/20 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/45 transition-colors hover:bg-sky-500/30"
            >
              <span>Tiếp theo</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span className="text-[11px] font-medium text-emerald-300">
              Hồ sơ hoàn tất ✓
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

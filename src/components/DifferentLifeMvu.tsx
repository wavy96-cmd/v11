import { useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Compass,
  FileText,
  GraduationCap,
  Heart,
  Lock,
  MapPin,
  Newspaper,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { MvuDifferentLifeMeta, MvuSnapshot } from '../types/ark';
import {
  createDefaultDifferentLifeMeta,
  formatDifferentLifeMoney,
} from '../utils/differentLifeMvuHelper';

interface DifferentLifeMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  pageLabel: string;
  onClose: () => void;
}

type DlTabId =
  | 'overview'
  | 'academics'
  | 'network'
  | 'finance'
  | 'career'
  | 'memory';

const TABS: Array<{ id: DlTabId; label: string; icon: typeof Compass }> = [
  { id: 'overview', label: 'Tổng quan', icon: Compass },
  { id: 'academics', label: 'Học tập', icon: GraduationCap },
  { id: 'network', label: 'Nhân mạch', icon: Users },
  { id: 'finance', label: 'Tài chính', icon: Wallet },
  { id: 'career', label: 'Sự nghiệp', icon: Briefcase },
  { id: 'memory', label: 'Ghi nhớ', icon: FileText },
];

function relationTone(score: number): { label: string; bar: string; text: string } {
  if (score <= -50) {
    return { label: 'Thù địch', bar: 'bg-rose-500', text: 'text-rose-300' };
  }
  if (score <= -15) {
    return { label: 'Xa cách / Lạnh nhạt', bar: 'bg-amber-500', text: 'text-amber-300' };
  }
  if (score < 20) {
    return { label: 'Xã giao', bar: 'bg-slate-400', text: 'text-slate-300' };
  }
  if (score < 55) {
    return { label: 'Thân thiện', bar: 'bg-sky-400', text: 'text-sky-300' };
  }
  if (score < 80) {
    return { label: 'Thân thiết', bar: 'bg-emerald-400', text: 'text-emerald-300' };
  }
  return { label: 'Khắc cốt ghi tâm', bar: 'bg-pink-400', text: 'text-pink-300' };
}

function KeyValueList({
  record,
  emptyLabel = 'Chưa có ghi nhận.',
}: {
  record: Record<string, string | number>;
  emptyLabel?: string;
}) {
  const entries = Object.entries(record || {}).filter(
    ([k, v]) => k && v !== '' && v !== null && v !== undefined,
  );
  if (entries.length === 0) {
    return <div className="text-xs text-slate-500 italic">{emptyLabel}</div>;
  }
  return (
    <div className="divide-y divide-white/[0.06]">
      {entries.map(([k, v]) => (
        <div
          key={k}
          className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-xs"
        >
          <span className="font-medium text-slate-200">{k}</span>
          <span className="text-slate-300 text-right tabular-nums">{String(v)}</span>
        </div>
      ))}
    </div>
  );
}

function StringList({
  items,
  emptyLabel = 'Chưa có ghi nhận.',
}: {
  items: string[];
  emptyLabel?: string;
}) {
  const clean = (items || []).filter((s) => Boolean(String(s || '').trim()));
  if (clean.length === 0) {
    return <div className="text-xs text-slate-500 italic">{emptyLabel}</div>;
  }
  return (
    <ul className="space-y-1.5 text-xs text-slate-200">
      {clean.map((item, idx) => (
        <li
          key={idx}
          className="rounded-lg bg-white/[0.025] px-2.5 py-1.5 ring-1 ring-inset ring-white/[0.06]"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-[#0e1526]/90 p-3.5 ring-1 ring-inset ring-white/[0.08]">
      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.06] pb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-200">
          {title}
        </h3>
        {subtitle && <span className="text-[11px] text-slate-400">{subtitle}</span>}
      </div>
      {children}
    </div>
  );
}

export function DifferentLifeMvu({
  snapshot,
  mcName,
  pageLabel,
  onClose,
}: DifferentLifeMvuProps) {
  const [activeTab, setActiveTab] = useState<DlTabId>('overview');

  const meta: MvuDifferentLifeMeta = useMemo(
    () => snapshot?.differentLife || createDefaultDifferentLifeMeta(null, mcName),
    [snapshot, mcName],
  );

  const stage = meta.world.lifeStage;
  const isEntStage =
    stage === 'Giải trí nội địa' || stage === 'Giải trí Hàn';

  const mergedRelations = useMemo(() => {
    const names = new Set<string>([
      ...Object.keys(meta.network.relationsBook || {}),
      ...Object.keys(meta.network.relationScores || {}),
    ]);
    return Array.from(names)
      .filter(Boolean)
      .map((name) => ({
        name,
        desc: meta.network.relationsBook?.[name] || '',
        score:
          typeof meta.network.relationScores?.[name] === 'number'
            ? meta.network.relationScores[name]
            : undefined,
      }))
      .sort((a, b) => (b.score ?? -999) - (a.score ?? -999));
  }, [meta.network.relationsBook, meta.network.relationScores]);

  const primaryStatLabel =
    stage === 'Cấp ba'
      ? `Học lực ${meta.academics.highSchool.academicPoints}/100`
      : stage === 'Đại học'
        ? `GPA ${meta.academics.cumulativeGpa.toFixed(2)}`
        : stage === 'Thạc sĩ'
          ? meta.academics.postgrad.degreeType || 'Thạc sĩ'
          : meta.professionalEval.currentStanding || meta.protagonist.occupation;

  const primaryStatSub =
    stage === 'Cấp ba'
      ? meta.academics.highSchool.classRank
        ? `Hạng lớp ${meta.academics.highSchool.classRank}`
        : `Hôm nay ${meta.academics.highSchool.dailyAcademicDelta >= 0 ? '+' : ''}${meta.academics.highSchool.dailyAcademicDelta}`
      : stage === 'Đại học'
        ? `${meta.academics.earnedCredits} tín chỉ đạt · ${meta.academics.failedCredits} trượt`
        : stage === 'Thạc sĩ'
          ? meta.academics.postgrad.thesisProgress || 'Đang nghiên cứu'
          : meta.work.currentTask || meta.protagonist.studentStatus;

  const allLocks = [
    ...(meta.plot.locks || []).map((x) => ({ group: 'Cốt truyện', text: x })),
    ...(meta.finance.locks || []).map((x) => ({ group: 'Tài chính', text: x })),
    ...(meta.network.locks || []).map((x) => ({ group: 'Nhân mạch', text: x })),
  ];

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 p-2 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Cổng Thông Tin Học Đường và Cuộc Đời"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#090e1c] text-slate-100 ring-1 ring-inset ring-sky-400/25 shadow-2xl">
        {/* Top Portal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] bg-gradient-to-r from-sky-500/12 via-indigo-500/8 to-transparent px-4 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
              <span>Cổng Thông Tin Học Đường &amp; Cuộc Đời · v1.4</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300 tabular-nums">{pageLabel}</span>
            </div>
            <h2 className="mt-0.5 truncate text-base font-bold text-white">
              {meta.protagonist.fullName || mcName || 'Nhân vật chính'}{' '}
              <span className="font-normal text-slate-400">·</span>{' '}
              <span className="text-sky-200">{stage}</span>
            </h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-300/90 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3 text-sky-300/80" />
                {meta.world.currentTime}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-emerald-300/80" />
                {meta.world.currentLocation}
              </span>
              {meta.world.termProgress && (
                <span className="text-slate-400">{meta.world.termProgress}</span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng MVU"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-slate-300 ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.12] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4 KPI Strip */}
        <div className="grid grid-cols-2 gap-2 border-b border-white/[0.07] bg-white/[0.015] px-4 py-2.5 sm:grid-cols-4">
          <div className="rounded-lg bg-[#0e1526] px-3 py-2 ring-1 ring-inset ring-white/[0.06]">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Tiền mặt hiện có
            </div>
            <div className="mt-0.5 text-sm font-bold text-emerald-300 tabular-nums">
              {formatDifferentLifeMoney(meta.finance.cash)}
            </div>
            <div className="truncate text-[10px] text-slate-400">
              {meta.protagonist.monthlySalary > 0
                ? `${formatDifferentLifeMoney(meta.protagonist.monthlySalary)}/tháng`
                : meta.finance.familyAllowance || '—'}
            </div>
          </div>

          <div className="rounded-lg bg-[#0e1526] px-3 py-2 ring-1 ring-inset ring-white/[0.06]">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              {stage === 'Cấp ba'
                ? 'Học lực THPT'
                : stage === 'Đại học'
                  ? 'Học vụ Đại học'
                  : stage === 'Thạc sĩ'
                    ? 'Nghiên cứu sinh'
                    : 'Địa vị / Công việc'}
            </div>
            <div className="mt-0.5 truncate text-sm font-bold text-sky-200 tabular-nums">
              {primaryStatLabel}
            </div>
            <div className="truncate text-[10px] text-slate-400">
              {primaryStatSub}
            </div>
          </div>

          <div className="rounded-lg bg-[#0e1526] px-3 py-2 ring-1 ring-inset ring-white/[0.06]">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Mạng lưới nhân mạch
            </div>
            <div className="mt-0.5 text-sm font-bold text-indigo-200 tabular-nums">
              {mergedRelations.length} người
            </div>
            <div className="truncate text-[10px] text-slate-400">
              {Object.keys(meta.network.lovers || {}).length > 0
                ? `Người yêu: ${Object.keys(meta.network.lovers).join(', ')}`
                : 'Độc thân · Đang mở rộng'}
            </div>
          </div>

          <div className="rounded-lg bg-[#0e1526] px-3 py-2 ring-1 ring-inset ring-white/[0.06]">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Độ nóng mập mờ
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5 text-sm font-bold text-pink-300 tabular-nums">
              <span>{meta.network.ambiguityHeat}/100</span>
              {meta.network.dailyAmbiguityGrowth !== 0 && (
                <span className="text-[10px] font-medium text-pink-200/80">
                  ({meta.network.dailyAmbiguityGrowth > 0 ? '+' : ''}
                  {meta.network.dailyAmbiguityGrowth})
                </span>
              )}
            </div>
            <div className="truncate text-[10px] text-slate-400">
              {meta.protagonist.mentalStatus}
            </div>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex overflow-x-auto border-b border-white/[0.08] bg-[#0b1120] px-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-sky-400 text-sky-100 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              {(meta.narrative.title || meta.narrative.lead) && (
                <div className="rounded-xl bg-gradient-to-r from-sky-500/10 to-indigo-500/5 p-3.5 ring-1 ring-inset ring-sky-400/20">
                  {meta.narrative.title && (
                    <div className="text-sm font-semibold text-sky-100">
                      {meta.narrative.title}
                    </div>
                  )}
                  {meta.narrative.lead && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {meta.narrative.lead}
                    </p>
                  )}
                </div>
              )}

              <SectionCard
                title="Hồ sơ Nhân vật chính"
                subtitle={`${meta.protagonist.gender} · ${meta.protagonist.age} tuổi`}
              >
                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs sm:grid-cols-3">
                  <div>
                    <div className="text-[10px] text-slate-400">Họ tên</div>
                    <div className="font-semibold text-white">
                      {meta.protagonist.fullName}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Ngày sinh</div>
                    <div className="text-slate-200 tabular-nums">
                      {meta.protagonist.birthDate} ({meta.protagonist.age} tuổi)
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Nguyên quán · Quốc tịch</div>
                    <div className="text-slate-200">
                      {[meta.protagonist.hometown, meta.protagonist.nationality]
                        .filter(Boolean)
                        .join(' · ') || '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Nghề nghiệp / Vai trò</div>
                    <div className="text-sky-200">{meta.protagonist.occupation}</div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[10px] text-slate-400">Học tịch / Đơn vị</div>
                    <div className="text-slate-200">
                      {meta.protagonist.studentStatus || meta.company.name || '—'}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-3 border-t border-white/[0.06] pt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <div>
                      <div className="text-[10px] text-slate-400">Ngoại hình</div>
                      <div className="text-slate-200">{meta.protagonist.appearance || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Trang phục</div>
                      <div className="text-slate-200">{meta.protagonist.outfit || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Thể chất &amp; Tâm lý</div>
                      <div className="text-slate-200">
                        {meta.protagonist.bodyStatus} · {meta.protagonist.mentalStatus}
                      </div>
                    </div>
                  </div>
                </div>
              </SectionCard>

              <SectionCard
                title="Đánh giá chuyên môn & Hiện diện xã hội"
                subtitle={meta.professionalEval.currentStanding}
              >
                <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                  <div>
                    <div className="text-[10px] text-slate-400">Năng lực chuyên môn</div>
                    <div className="text-slate-200">
                      {meta.professionalEval.professionalSkill}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Xu hướng truyền thông</div>
                    <div className="text-slate-200">
                      {meta.professionalEval.mediaTrend}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Đánh giá xã hội</div>
                    <div className="text-slate-200">
                      {meta.professionalEval.socialEvaluation}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Nền tảng người hâm mộ</div>
                    <div className="text-slate-200">
                      {meta.professionalEval.fanbase}
                    </div>
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="Bảng tin 4 chiều (Thời đại · Xã hội · Trường · Ngành)">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                  {[
                    { label: 'Tin tức thời đại', list: meta.world.eraNews },
                    { label: 'Tiêu điểm xã hội', list: meta.world.socialFocus },
                    { label: 'Động thái trường học', list: meta.world.campusDynamics },
                    { label: 'Tin tức ngành nghề', list: meta.world.industryNews },
                  ].map((group) => (
                    <div
                      key={group.label}
                      className="rounded-lg bg-white/[0.02] p-2.5 ring-1 ring-inset ring-white/[0.06]"
                    >
                      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
                        <Newspaper className="h-3.5 w-3.5 text-sky-300" />
                        <span>{group.label}</span>
                      </div>
                      {group.list.length > 0 ? (
                        <ul className="space-y-1 text-[11px] leading-relaxed text-slate-300">
                          {group.list.map((item, idx) => (
                            <li key={idx} className="flex gap-1.5">
                              <span className="text-sky-400">·</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-[11px] text-slate-500 italic">
                          Chưa có tin tức mới.
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </SectionCard>
            </>
          )}

          {/* TAB 2: ACADEMICS */}
          {activeTab === 'academics' && (
            <>
              {/* High School Panel */}
              {(stage === 'Cấp ba' ||
                Boolean(meta.academics.highSchool.school) ||
                Object.keys(meta.academics.highSchool.subjectScores || {}).length > 0) && (
                <SectionCard
                  title="Hồ sơ Cấp Ba (THPT)"
                  subtitle={
                    meta.academics.highSchool.school ||
                    meta.protagonist.studentStatus
                  }
                >
                  <div className="mb-3 rounded-lg bg-white/[0.025] p-3 ring-1 ring-inset ring-white/[0.06]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">
                        Điểm học lực tổng hợp
                      </span>
                      <span className="font-bold text-sky-300 tabular-nums">
                        {meta.academics.highSchool.academicPoints} / 100
                        {meta.academics.highSchool.dailyAcademicDelta !== 0 && (
                          <span className="ml-1.5 text-[11px] font-normal text-emerald-300">
                            (hôm nay{' '}
                            {meta.academics.highSchool.dailyAcademicDelta > 0
                              ? '+'
                              : ''}
                            {meta.academics.highSchool.dailyAcademicDelta})
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
                        style={{
                          width: `${Math.max(0, Math.min(100, meta.academics.highSchool.academicPoints))}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-3 mb-3">
                    <div>
                      <div className="text-[10px] text-slate-400">Khối lớp</div>
                      <div className="text-slate-100">
                        {meta.academics.highSchool.gradeLevel || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Tổ hợp môn</div>
                      <div className="text-slate-100">
                        {meta.academics.highSchool.subjectCombo || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Hướng học lên</div>
                      <div className="text-slate-100">
                        {meta.academics.highSchool.track || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Thứ hạng lớp / khối</div>
                      <div className="text-sky-200 tabular-nums">
                        {[
                          meta.academics.highSchool.classRank,
                          meta.academics.highSchool.gradeRank,
                        ]
                          .filter(Boolean)
                          .join(' / ') || 'Chưa thi'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Xu hướng · Thi học lực</div>
                      <div className="text-slate-200">
                        {[
                          meta.academics.highSchool.rankTrend,
                          meta.academics.highSchool.academicTest,
                        ]
                          .filter(Boolean)
                          .join(' · ') || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">GVCN</div>
                      <div className="text-slate-200">
                        {meta.academics.highSchool.homeroomTeacher || '—'}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-white/[0.06] pt-2.5">
                    <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                      Điểm các môn thi gần nhất
                    </div>
                    <KeyValueList
                      record={meta.academics.highSchool.subjectScores}
                      emptyLabel="Chưa có bảng điểm môn học."
                    />
                  </div>
                </SectionCard>
              )}

              {/* University Panel */}
              {(stage === 'Đại học' ||
                Object.keys(meta.academics.currentCourses || {}).length > 0 ||
                meta.academics.earnedCredits > 0) && (
                <SectionCard
                  title="Học vụ Đại học & Thời khóa biểu"
                  subtitle={meta.academics.academicStatus}
                >
                  <div className="mb-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-white/[0.025] p-2.5 ring-1 ring-inset ring-white/[0.06]">
                      <div className="text-[10px] text-slate-400">GPA tích lũy</div>
                      <div className="mt-0.5 text-base font-bold text-sky-300 tabular-nums">
                        {meta.academics.cumulativeGpa.toFixed(2)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-white/[0.025] p-2.5 ring-1 ring-inset ring-white/[0.06]">
                      <div className="text-[10px] text-slate-400">Tín chỉ đạt</div>
                      <div className="mt-0.5 text-base font-bold text-emerald-300 tabular-nums">
                        {meta.academics.earnedCredits}
                      </div>
                    </div>
                    <div className="rounded-lg bg-white/[0.025] p-2.5 ring-1 ring-inset ring-white/[0.06]">
                      <div className="text-[10px] text-slate-400">Tín chỉ trượt</div>
                      <div className="mt-0.5 text-base font-bold text-rose-300 tabular-nums">
                        {meta.academics.failedCredits}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
                        <BookOpen className="h-3.5 w-3.5 text-sky-300" />
                        <span>Môn học học kỳ này / Thời khóa biểu</span>
                      </div>
                      <KeyValueList
                        record={meta.academics.currentCourses}
                        emptyLabel="Chưa đăng ký môn học trong học kỳ này."
                      />
                    </div>

                    {Object.keys(meta.academics.failedCourses || {}).length > 0 && (
                      <div className="border-t border-white/[0.06] pt-2.5">
                        <div className="mb-1 text-[11px] font-semibold text-rose-300">
                          Môn chưa đạt / Cần học lại
                        </div>
                        <KeyValueList record={meta.academics.failedCourses} />
                      </div>
                    )}

                    {Object.keys(meta.academics.disciplinaryRecords || {}).length > 0 && (
                      <div className="border-t border-white/[0.06] pt-2.5">
                        <div className="mb-1 text-[11px] font-semibold text-amber-300">
                          Hồ sơ kỷ luật
                        </div>
                        <KeyValueList record={meta.academics.disciplinaryRecords} />
                      </div>
                    )}
                  </div>
                </SectionCard>
              )}

              {/* Postgrad / Master's Panel */}
              {(stage === 'Thạc sĩ' ||
                Boolean(meta.academics.postgrad.advisor) ||
                Boolean(meta.academics.postgrad.researchDirection)) && (
                <SectionCard
                  title="Hồ sơ Nghiên cứu sinh (Thạc sĩ / Tiến sĩ)"
                  subtitle={meta.academics.postgrad.degreeType || 'Cao học'}
                >
                  <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                    <div>
                      <div className="text-[10px] text-slate-400">Giảng viên hướng dẫn</div>
                      <div className="font-medium text-white">
                        {meta.academics.postgrad.advisor || 'Chưa phân công'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Hướng nghiên cứu</div>
                      <div className="text-sky-200">
                        {meta.academics.postgrad.researchDirection || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Họp nhóm nghiên cứu</div>
                      <div className="text-slate-200">
                        {meta.academics.postgrad.groupMeeting || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Bảo vệ đề cương &amp; Giữa kỳ</div>
                      <div className="text-slate-200">
                        {[
                          meta.academics.postgrad.proposalDefense,
                          meta.academics.postgrad.midtermCheck,
                        ]
                          .filter(Boolean)
                          .join(' · ') || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Tiến độ luận văn</div>
                      <div className="text-slate-200">
                        {meta.academics.postgrad.thesisProgress || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Yêu cầu công bố &amp; Trợ cấp</div>
                      <div className="text-emerald-200">
                        {[
                          meta.academics.postgrad.publicationReq,
                          meta.academics.postgrad.researchStipend,
                        ]
                          .filter(Boolean)
                          .join(' · ') || '—'}
                      </div>
                    </div>
                  </div>
                </SectionCard>
              )}

              {stage !== 'Cấp ba' &&
                stage !== 'Đại học' &&
                stage !== 'Thạc sĩ' &&
                Object.keys(meta.academics.currentCourses || {}).length === 0 &&
                !meta.academics.highSchool.school &&
                !meta.academics.postgrad.advisor && (
                  <SectionCard title="Trạng thái Học vấn">
                    <div className="text-xs text-slate-300">
                      Hiện đang ở giai đoạn <strong className="text-sky-200">{stage}</strong> (
                      {meta.protagonist.studentStatus || 'Đã tốt nghiệp / Đi làm'}). Trạng thái học vụ:{' '}
                      {meta.academics.academicStatus}.
                    </div>
                  </SectionCard>
                )}
            </>
          )}

          {/* TAB 3: NETWORK */}
          {activeTab === 'network' && (
            <>
              <SectionCard
                title="Sổ quan hệ & Điểm quan hệ (-100 ~ +100)"
                subtitle={`${mergedRelations.length} nhân vật`}
              >
                {mergedRelations.length === 0 ? (
                  <div className="text-xs text-slate-500 italic">
                    Chưa có nhân vật nào được ghi vào sổ quan hệ.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {mergedRelations.map((rel) => {
                      const score = rel.score ?? 0;
                      const tone = relationTone(score);
                      const pct = Math.max(0, Math.min(100, ((score + 100) / 200) * 100));
                      return (
                        <div
                          key={rel.name}
                          className="rounded-lg bg-white/[0.025] p-3 ring-1 ring-inset ring-white/[0.07]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white">
                              {rel.name}
                            </span>
                            {rel.score !== undefined && (
                              <span
                                className={`text-[11px] font-semibold tabular-nums ${tone.text}`}
                              >
                                {score > 0 ? `+${score}` : score} · {tone.label}
                              </span>
                            )}
                          </div>
                          {rel.desc && (
                            <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                              {rel.desc}
                            </p>
                          )}
                          {rel.score !== undefined && (
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                              <div
                                className={`h-full rounded-full ${tone.bar}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </SectionCard>

              {(Object.keys(meta.network.lovers || {}).length > 0 ||
                Object.keys(meta.network.paramours || {}).length > 0) && (
                <SectionCard title="Tình cảm · Người yêu & Mập mờ">
                  <div className="space-y-2.5">
                    {Object.keys(meta.network.lovers || {}).length > 0 && (
                      <div>
                        <div className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-pink-300">
                          <Heart className="h-3.5 w-3.5" />
                          <span>Người yêu</span>
                        </div>
                        <KeyValueList record={meta.network.lovers} />
                      </div>
                    )}
                    {Object.keys(meta.network.paramours || {}).length > 0 && (
                      <div className="border-t border-white/[0.06] pt-2">
                        <div className="mb-1 text-[11px] font-semibold text-rose-300">
                          Mối quan hệ ngoài luồng / Tình nhân
                        </div>
                        <KeyValueList record={meta.network.paramours} />
                      </div>
                    )}
                  </div>
                </SectionCard>
              )}

              {Object.keys(meta.network.team || {}).length > 0 && (
                <SectionCard title="Đội ngũ / Cộng sự">
                  <KeyValueList record={meta.network.team} />
                </SectionCard>
              )}

              {Object.keys(meta.network.starProfiles || {}).length > 0 && (
                <SectionCard title="Hồ sơ ngôi sao & Nhân vật nổi bật">
                  <KeyValueList record={meta.network.starProfiles} />
                </SectionCard>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SectionCard title="Tương tác gần đây">
                  <StringList
                    items={meta.network.recentInteractions}
                    emptyLabel="Chưa có lịch sử tương tác gần đây."
                  />
                </SectionCard>
                <SectionCard title="Bản đồ xã giao & Cục diện">
                  <StringList
                    items={meta.network.socialMap}
                    emptyLabel="Chưa mở khóa bản đồ xã giao."
                  />
                </SectionCard>
              </div>
            </>
          )}

          {/* TAB 4: FINANCE */}
          {activeTab === 'finance' && (
            <>
              <SectionCard title="Tổng quan Tài chính cá nhân">
                <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                  <div>
                    <div className="text-[10px] text-slate-400">Tiền mặt / Số dư</div>
                    <div className="font-bold text-emerald-300 tabular-nums">
                      {formatDifferentLifeMoney(meta.finance.cash)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Thu nhập / Lương tháng</div>
                    <div className="text-slate-100 tabular-nums">
                      {meta.protagonist.monthlySalary > 0
                        ? formatDifferentLifeMoney(meta.protagonist.monthlySalary)
                        : 'Chưa có'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Chu cấp gia đình</div>
                    <div className="text-slate-100">
                      {meta.finance.familyAllowance || 'Không'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Nợ nần</div>
                    <div className="text-rose-300 tabular-nums">
                      {meta.protagonist.debt > 0
                        ? formatDifferentLifeMoney(meta.protagonist.debt)
                        : 'Không'}
                    </div>
                  </div>
                </div>
                {(meta.protagonist.assets > 0 || meta.finance.fxRate) && (
                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/[0.06] pt-2 text-[11px] text-slate-300">
                    {meta.protagonist.assets > 0 && (
                      <span className="tabular-nums">
                        Tổng tài sản cá nhân: {formatDifferentLifeMoney(meta.protagonist.assets)}
                      </span>
                    )}
                    {meta.finance.fxRate && (
                      <span className="text-sky-200">
                        Quy đổi ngoại tệ: {meta.finance.fxRate}
                      </span>
                    )}
                  </div>
                )}
              </SectionCard>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SectionCard title="Khoản thu chi (Sổ cái)">
                  <KeyValueList
                    record={meta.finance.ledger}
                    emptyLabel="Chưa có biến động thu chi."
                  />
                </SectionCard>
                <SectionCard title="Việc làm thêm">
                  <KeyValueList
                    record={meta.finance.partTimeJobs}
                    emptyLabel="Chưa có việc làm thêm."
                  />
                </SectionCard>
                <SectionCard title="Tài sản cố định & Bất động sản">
                  <div className="space-y-2.5">
                    <KeyValueList
                      record={meta.finance.fixedAssets}
                      emptyLabel="Chưa có tài sản cố định."
                    />
                    {Object.keys(meta.finance.realEstate || {}).length > 0 && (
                      <div className="border-t border-white/[0.06] pt-2">
                        <div className="mb-1 text-[11px] font-semibold text-amber-200">
                          Bất động sản
                        </div>
                        <KeyValueList record={meta.finance.realEstate} />
                      </div>
                    )}
                  </div>
                </SectionCard>
                <SectionCard title="Vật phẩm quan trọng">
                  <KeyValueList
                    record={meta.finance.importantItems}
                    emptyLabel="Chưa ghi nhận vật phẩm đặc biệt."
                  />
                </SectionCard>
              </div>
            </>
          )}

          {/* TAB 5: CAREER, RESUME & ENTERTAINMENT */}
          {activeTab === 'career' && (
            <>
              <SectionCard
                title="Lý lịch & Đầu ra (Tốt nghiệp / Định hướng)"
                subtitle={meta.resume.politicalStatus}
              >
                <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2 mb-3">
                  <div>
                    <div className="text-[10px] text-slate-400">Định hướng đầu ra</div>
                    <div className="font-medium text-sky-200">
                      {meta.outcome.direction}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Bến đỗ cuối cùng</div>
                    <div className="text-slate-100">
                      {meta.outcome.finalDestination}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 border-t border-white/[0.06] pt-2.5 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 text-[11px] font-semibold text-slate-300">
                      Giải thưởng &amp; Chứng chỉ
                    </div>
                    <KeyValueList
                      record={{
                        ...meta.resume.awardHistory,
                        ...meta.resume.certificates,
                      }}
                      emptyLabel="Chưa có giải thưởng hoặc chứng chỉ."
                    />
                  </div>
                  <div>
                    <div className="mb-1 text-[11px] font-semibold text-slate-300">
                      Thực tập &amp; Công tác sinh viên
                    </div>
                    <KeyValueList
                      record={{
                        ...meta.resume.internships,
                        ...meta.resume.studentWork,
                      }}
                      emptyLabel="Chưa có kinh nghiệm thực tập."
                    />
                  </div>
                </div>
              </SectionCard>

              <SectionCard
                title="Công ty & Công việc Công sở"
                subtitle={meta.company.name}
              >
                <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-3 mb-3">
                  <div>
                    <div className="text-[10px] text-slate-400">Doanh nghiệp · Loại hình</div>
                    <div className="font-medium text-white inline-flex items-center gap-1">
                      <Building2 className="h-3 w-3 text-sky-300" />
                      {meta.company.name}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {meta.company.companyType} · {meta.company.mainBusiness}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Hợp đồng · Thâm niên</div>
                    <div className="text-slate-100 tabular-nums">
                      {meta.work.contractStatus} · {meta.work.tenureYears} năm
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Cổ phần: {meta.work.equity}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Nhiệm vụ hiện tại</div>
                    <div className="text-sky-200">{meta.work.currentTask}</div>
                    {meta.work.promotionProgress && (
                      <div className="text-[10px] text-emerald-300">
                        Thăng tiến: {meta.work.promotionProgress}
                      </div>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2.5 border-t border-white/[0.06] pt-2.5 text-xs sm:grid-cols-2">
                  <div>
                    <div className="text-[10px] text-slate-400">Đánh giá nội bộ / Chuyên môn</div>
                    <div className="text-slate-200">
                      {meta.workEvaluation.internalEval} ·{' '}
                      {meta.workEvaluation.professionalSkill}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Ảnh hưởng ngành / Xã hội</div>
                    <div className="text-slate-200">
                      {meta.workEvaluation.industryInfluence} ·{' '}
                      {meta.workEvaluation.socialEval}
                    </div>
                  </div>
                </div>
                {(Object.keys(meta.work.rankSystem || {}).length > 0 ||
                  Object.keys(meta.work.shiftSchedule || {}).length > 0) && (
                  <div className="mt-2.5 grid grid-cols-1 gap-3 border-t border-white/[0.06] pt-2.5 sm:grid-cols-2">
                    <KeyValueList
                      record={meta.work.rankSystem}
                      emptyLabel="Chưa rõ hệ thống cấp bậc."
                    />
                    <KeyValueList
                      record={meta.work.shiftSchedule}
                      emptyLabel="Chưa có lịch trực."
                    />
                  </div>
                )}
              </SectionCard>

              {(isEntStage ||
                meta.valueAnalysis.agency !== 'Chưa có' ||
                Object.keys(meta.representativeWorks.filmTv || {}).length > 0 ||
                Object.keys(meta.representativeWorks.music || {}).length > 0 ||
                Object.keys(meta.butterflyEffect.erasedList || {}).length > 0) && (
                <SectionCard
                  title="Giới Giải Trí · Tác phẩm & Hiệu ứng Cánh Bướm"
                  subtitle={meta.valueAnalysis.agency}
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <div className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-amber-200">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Phim ảnh · Âm nhạc · Tạp kỹ</span>
                      </div>
                      <KeyValueList
                        record={{
                          ...meta.representativeWorks.filmTv,
                          ...meta.representativeWorks.music,
                          ...meta.representativeWorks.variety,
                          ...meta.representativeWorks.awards,
                        }}
                        emptyLabel="Chưa có tác phẩm tiêu biểu."
                      />
                    </div>
                    <div>
                      <div className="mb-1 text-[11px] font-semibold text-sky-200">
                        Đại diện quảng cáo &amp; Dự án đầu tư
                      </div>
                      <KeyValueList
                        record={{
                          ...meta.valueAnalysis.endorsements,
                          ...meta.valueAnalysis.investmentProjects,
                        }}
                        emptyLabel="Chưa có hợp đồng quảng cáo/đầu tư."
                      />
                    </div>
                  </div>

                  {(Object.keys(meta.butterflyEffect.erasedList || {}).length > 0 ||
                    Object.keys(meta.butterflyEffect.swappedPositions || {}).length > 0) && (
                    <div className="mt-3 border-t border-white/[0.06] pt-2.5">
                      <div className="mb-1 text-[11px] font-semibold text-fuchsia-300">
                        Hiệu ứng Cánh Bướm (Nhân vật/Vị trí thay đổi so với nguyên gốc)
                      </div>
                      <KeyValueList
                        record={{
                          ...meta.butterflyEffect.swappedPositions,
                          ...meta.butterflyEffect.erasedList,
                        }}
                      />
                    </div>
                  )}
                </SectionCard>
              )}
            </>
          )}

          {/* TAB 6: MEMORY, DIRECTION & LOCKS */}
          {activeTab === 'memory' && (
            <>
              <SectionCard title="Sổ ghi nhớ cốt truyện">
                <KeyValueList
                  record={meta.plot.notebook}
                  emptyLabel="Chưa có ghi chú cốt truyện nào được lưu."
                />
              </SectionCard>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SectionCard title="Định hướng · Library (Sự kiện chờ mở)">
                  <StringList
                    items={meta.direction.library}
                    emptyLabel="Chưa có định hướng mở sẵn."
                  />
                </SectionCard>
                <SectionCard title="Định hướng · Ban (Sự kiện đã khóa/loại bỏ)">
                  <StringList
                    items={meta.direction.ban}
                    emptyLabel="Chưa có mục bị cấm/đóng."
                  />
                </SectionCard>
              </div>

              {allLocks.length > 0 && (
                <SectionCard title="Khóa trạng thái bảo vệ">
                  <div className="space-y-1.5">
                    {allLocks.map((lk, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-xs text-amber-200"
                      >
                        <Lock className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span className="text-slate-400">[{lk.group}]</span>
                        <span>{lk.text}</span>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              )}

              {meta.lastPatchAnalysis && (
                <SectionCard title="Ghi nhận đồng bộ lượt gần nhất">
                  <p className="text-xs leading-relaxed text-slate-300">
                    {meta.lastPatchAnalysis}
                  </p>
                </SectionCard>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

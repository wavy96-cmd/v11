import { useEffect, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Building2,
  Feather,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import type { WebnovelProfile } from '../types/ark';
import {
  WEBNOVEL_ASSISTANTS,
  WEBNOVEL_PLATFORMS,
  WEBNOVEL_STYLE_PACKAGES,
} from '../data/webnovelBuiltInLorebook';

interface WebnovelSetupFormProps {
  profile: WebnovelProfile;
  activeLoreCount: number;
  onChange: (next: WebnovelProfile) => void;
  onOpenLorebook: () => void;
}

const GENDER_OPTIONS = ['Nam', 'Nữ', 'Khác'] as const;

export function WebnovelSetupForm({
  profile,
  activeLoreCount,
  onChange,
  onOpenLorebook,
}: WebnovelSetupFormProps) {
  const [tagsDraft, setTagsDraft] = useState(() =>
    (profile.novelTags || []).join(', '),
  );

  useEffect(() => {
    const joined = (profile.novelTags || []).join(', ');
    setTagsDraft((prev) => {
      const prevNorm = prev
        .split(/[,;|]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .join(', ');
      return prevNorm === joined ? prev : joined;
    });
  }, [profile.novelTags]);

  const patch = (partial: Partial<WebnovelProfile>) => {
    onChange({ ...profile, ...partial });
  };

  const handleTagsChange = (raw: string) => {
    setTagsDraft(raw);
    const parsed = raw
      .split(/[,;|]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);
    patch({ novelTags: parsed });
  };

  return (
    <div className="mt-3 overflow-hidden rounded-xl bg-[#0d1424]/95 ring-1 ring-inset ring-amber-400/25">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-gradient-to-r from-amber-500/12 via-orange-500/8 to-transparent px-3.5 py-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-100">
            <Feather className="h-4 w-4 shrink-0 text-amber-300" />
            <span>Hồ Sơ Tác Giả · Theo Đuổi Ước Mơ Tại Khởi Điểm 1.3</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-300/85">
            Đang nạp {activeLoreCount}/7 module Lorebook Văn Học Mạng (Khởi Điểm · Tấn Giang · Phiên Xoay · Mật Ong · C-Biz &amp; Thượng Lưu)
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenLorebook}
          className="inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-500/16 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/35 transition-colors hover:bg-amber-500/26 whitespace-nowrap"
        >
          <BookMarked className="h-3.5 w-3.5" />
          <span>Xem Lorebook</span>
        </button>
      </div>

      <div className="space-y-4 p-3.5 sm:p-4">
        {/* 1. Author Identity */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-200/90">
            <User className="h-3.5 w-3.5 text-amber-300" />
            <span>1. Hồ sơ Tác giả</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Họ tên tác giả
              </label>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => patch({ fullName: e.target.value })}
                placeholder="VD: Lâm Mặc"
                className="min-h-[38px] w-full rounded-lg border border-white/[0.09] bg-[#080e1a] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/75 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Bút danh
              </label>
              <input
                type="text"
                value={profile.penName}
                onChange={(e) => patch({ penName: e.target.value })}
                placeholder="VD: Mặc Vũ Thâm Canh"
                className="min-h-[38px] w-full rounded-lg border border-white/[0.09] bg-[#080e1a] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/75 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Giới tính
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#080e1a] p-1 ring-1 ring-inset ring-white/[0.08]">
                {GENDER_OPTIONS.map((g) => {
                  const active = profile.gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => patch({ gender: g })}
                      className={`min-h-[30px] rounded-md text-[11px] font-semibold transition-colors ${
                        active
                          ? 'bg-amber-500/20 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Tuổi (mặc định 18)
              </label>
              <input
                type="number"
                min={12}
                max={80}
                value={profile.age}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  if (Number.isFinite(parsed)) {
                    patch({ age: Math.max(12, Math.min(80, parsed)) });
                  }
                }}
                className="min-h-[38px] w-full rounded-lg border border-white/[0.09] bg-[#080e1a] px-3 py-1.5 text-xs text-slate-100 tabular-nums focus:border-amber-400/75 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Phong thái / Ngoại hình
              </label>
              <input
                type="text"
                value={profile.appearance}
                onChange={(e) => patch({ appearance: e.target.value })}
                placeholder="Dáng người, trang phục, thói quen gõ chữ..."
                className="min-h-[38px] w-full rounded-lg border border-white/[0.09] bg-[#080e1a] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/75 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 2. Platform Selector (7 platforms) */}
        <div className="space-y-2 border-t border-white/[0.07] pt-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-200/90">
              <Building2 className="h-3.5 w-3.5 text-sky-300" />
              <span>2. Nền tảng ký hợp đồng (7 trang lớn)</span>
            </div>
            <span className="text-[11px] text-slate-400">
              {profile.platform}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {WEBNOVEL_PLATFORMS.map((plat) => {
              const active = profile.platform === plat.name;
              const isFree = plat.billingMode === 'Miễn phí';
              return (
                <button
                  key={plat.name}
                  type="button"
                  onClick={() => patch({ platform: plat.name })}
                  className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                    active
                      ? 'bg-sky-500/16 ring-sky-400/60 shadow-[0_0_16px_-6px_rgba(56,189,248,0.45)]'
                      : 'bg-[#080e1a]/80 ring-white/[0.08] hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-slate-100">
                      {plat.name}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                          isFree
                            ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/35'
                            : 'bg-amber-500/15 text-amber-200 ring-amber-400/35'
                        }`}
                      >
                        {plat.billingMode}
                      </span>
                      <span className="text-[10px] text-slate-400 tabular-nums">
                        {plat.launchYear}+
                      </span>
                    </div>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300/90">
                    {plat.tagline}
                  </div>
                  <div className="mt-0.5 text-[10px] leading-relaxed text-slate-400">
                    {plat.splitNote}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Debut Novel Config */}
        <div className="space-y-2.5 border-t border-white/[0.07] pt-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-200/90">
            <BookOpen className="h-3.5 w-3.5 text-emerald-300" />
            <span>3. Tác phẩm mở màn</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Tên tiểu thuyết
              </label>
              <input
                type="text"
                value={profile.novelTitle}
                onChange={(e) => patch({ novelTitle: e.target.value })}
                placeholder="VD: Thái Sơ Kiếm Khí Lục"
                className="min-h-[38px] w-full rounded-lg border border-white/[0.09] bg-[#080e1a] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/75 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Thể loại tiểu thuyết
              </label>
              <input
                type="text"
                value={profile.novelGenre}
                onChange={(e) => patch({ novelGenre: e.target.value })}
                placeholder="VD: Huyền Huyễn / Đô Thị / Cổ Ngôn"
                className="min-h-[38px] w-full rounded-lg border border-white/[0.09] bg-[#080e1a] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/75 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-300">
              Thẻ nhãn (Tags, cách nhau bằng dấu phẩy)
            </label>
            <input
              type="text"
              value={tagsDraft}
              onChange={(e) => handleTagsChange(e.target.value)}
              placeholder="VD: Nhiệt huyết, Thăng cấp, Cẩn trọng, Khởi động lạnh"
              className="min-h-[38px] w-full rounded-lg border border-white/[0.09] bg-[#080e1a] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/75 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-300">
              Đại cương cốt truyện
            </label>
            <textarea
              rows={2}
              value={profile.novelOutline}
              onChange={(e) => patch({ novelOutline: e.target.value })}
              placeholder="Tóm tắt mạch truyện chính, bàn tay vàng, xung đột trung tâm..."
              className="w-full resize-y rounded-lg border border-white/[0.09] bg-[#080e1a] px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/75 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-300">
              Nhân vật chính trong tiểu thuyết
            </label>
            <input
              type="text"
              value={profile.novelMainCharacters}
              onChange={(e) => patch({ novelMainCharacters: e.target.value })}
              placeholder="VD: Trần Tịch (Nam chính · Lạnh lùng), Tô Vãn (Sư tỷ · Y quán)"
              className="min-h-[38px] w-full rounded-lg border border-white/[0.09] bg-[#080e1a] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/75 focus:outline-none"
            />
          </div>
        </div>

        {/* 4. Assistant & Style Package */}
        <div className="space-y-3 border-t border-white/[0.07] pt-3">
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-200/90">
              <Users className="h-3.5 w-3.5 text-purple-300" />
              <span>4. Chọn Trợ lý sáng tác</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {WEBNOVEL_ASSISTANTS.map((asst) => {
                const active = profile.assistantId === asst.id;
                return (
                  <button
                    key={asst.id}
                    type="button"
                    onClick={() => patch({ assistantId: asst.id })}
                    className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                      active
                        ? 'bg-purple-500/18 ring-purple-400/65 text-purple-50'
                        : 'bg-[#080e1a]/80 ring-white/[0.08] text-slate-200 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xs font-bold">{asst.codeName}</span>
                      <span className="rounded-md bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] text-purple-200">
                        {asst.speakerPrefix}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300/90">
                      {asst.personality}
                    </p>
                    <p className="mt-1 text-[10px] text-purple-200/80">
                      Sở trường: {asst.strengths}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-200/90">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>5. Gói Văn phong đại thần (Định hướng ngòi bút AI)</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {WEBNOVEL_STYLE_PACKAGES.map((pkg) => {
                const active = profile.styleId === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => patch({ styleId: pkg.id })}
                    className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                      active
                        ? 'bg-amber-500/18 ring-amber-400/65 text-amber-50'
                        : 'bg-[#080e1a]/80 ring-white/[0.08] text-slate-200 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xs font-bold">{pkg.label}</span>
                      <span className="text-[10px] text-amber-200/80">
                        {pkg.authorName}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300/90">
                      {pkg.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

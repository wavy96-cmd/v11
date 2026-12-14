import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cpu,
  Globe2,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizDailySystemUpdateLog,
  ShowbizPhoneState,
} from '../types/ark';
import {
  evaluateDailySystemUpdateSnapshot,
  recordDailyUpdateLog,
  SHOWBIZ_DAILY_MODULE_CATALOG,
} from '../utils/showbizDailyUpdateEngine';
import { getShowbizRegionMeta, resolveShowbizRegion } from '../utils/showbizRegionEngine';
import { runCompleteDailySystemUpdate } from '../utils/showbizSyncEngine';
import { getStoryClockStamp } from '../utils/storyClock';

interface ShowbizSettingsAppProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  onUpdatePhone: (updater: (prev: ShowbizPhoneState) => ShowbizPhoneState) => void;
  onJumpToTab: (tabId: string) => void;
  onOpenAiConfig: () => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

export const ShowbizSettingsApp: React.FC<ShowbizSettingsAppProps> = React.memo(
  ({
    state,
    phone,
    onUpdatePhone,
    onJumpToTab,
    onOpenAiConfig,
    onShowBanner,
  }) => {
    const stamp = useMemo(
      () => getStoryClockStamp(state.memory?.storyClock),
      [state.memory?.storyClock],
    );
    const region = useMemo(
      () => resolveShowbizRegion(state, phone),
      [state, phone],
    );
    const regionMeta = useMemo(() => getShowbizRegionMeta(region), [region]);

    const liveTodaySnapshot = useMemo(
      () => evaluateDailySystemUpdateSnapshot(state, phone),
      [state, phone],
    );

    const [selectedDayKey, setSelectedDayKey] = useState<string>(stamp.dayKey);
    const [syncing, setSyncing] = useState(false);

    // Đảm bảo mốc ngày hôm nay luôn có bản ghi kiểm tra lưu bền vững
    const recordedKeyRef = useRef<string>('');
    useEffect(() => {
      const k = `${stamp.dayKey}|${liveTodaySnapshot.completedCount}`;
      if (recordedKeyRef.current === k) return;
      recordedKeyRef.current = k;
      const existing = (phone.dailyUpdateLogs || []).find(
        (l) => l.dayKey === stamp.dayKey,
      );
      if (
        !existing ||
        existing.completedCount !== liveTodaySnapshot.completedCount
      ) {
        onUpdatePhone((prev) => ({
          ...prev,
          dailyUpdateLogs: recordDailyUpdateLog(prev, liveTodaySnapshot),
        }));
      }
    }, [stamp.dayKey, liveTodaySnapshot, phone.dailyUpdateLogs, onUpdatePhone]);

    // Danh sách các ngày (ngày hiện tại live + lịch sử các ngày trước)
    const dayLogs = useMemo<ShowbizDailySystemUpdateLog[]>(() => {
      const history = (phone.dailyUpdateLogs || []).filter(
        (l) => l.dayKey !== stamp.dayKey,
      );
      return [liveTodaySnapshot, ...history].slice(0, 30);
    }, [phone.dailyUpdateLogs, liveTodaySnapshot, stamp.dayKey]);

    const activeLog = useMemo(() => {
      return (
        dayLogs.find((l) => l.dayKey === selectedDayKey) || liveTodaySnapshot
      );
    }, [dayLogs, selectedDayKey, liveTodaySnapshot]);

    const isViewingToday = activeLog.dayKey === stamp.dayKey;
    const pct = Math.round(
      (activeLog.completedCount / Math.max(1, activeLog.totalCount)) * 100,
    );

    const moduleTabById = useMemo(() => {
      const map = new Map<string, string>();
      for (const m of SHOWBIZ_DAILY_MODULE_CATALOG) {
        map.set(m.id, m.tabTarget);
      }
      return map;
    }, []);

    const handleReCheckToday = () => {
      const snap = evaluateDailySystemUpdateSnapshot(state, phone);
      onUpdatePhone((prev) => ({
        ...prev,
        dailyUpdateLogs: recordDailyUpdateLog(prev, snap),
        stateRevision: (prev.stateRevision || 0) + 1,
      }));
      setSelectedDayKey(stamp.dayKey);
      onShowBanner?.(
        `Đã kiểm tra cập nhật ngày ${stamp.dateStr}: ${snap.completedCount}/${snap.totalCount} mục đã đầy đủ.`,
        'info',
      );
    };

    const handleRunFullDailySync = (forceAll: boolean) => {
      if (syncing) return;
      setSyncing(true);
      try {
        let summaryText = '';
        onUpdatePhone((prev) => {
          const res = runCompleteDailySystemUpdate(state, prev, { forceAll });
          summaryText = res.summary;
          return res.nextPhone;
        });
        setSelectedDayKey(stamp.dayKey);
        if (summaryText) onShowBanner?.(summaryText, 'info');
      } finally {
        setSyncing(false);
      }
    };

    return (
      <div className="space-y-3">
        {/* Settings Header */}
        <div className="rounded-2xl border border-slate-400/20 bg-gradient-to-br from-[#172033] via-[#101829] to-[#0f172a] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-500 to-slate-700 text-white shadow-sm">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  Cài đặt Điện thoại Showbiz
                </h3>
                <p className="text-[11px] text-slate-300">
                  Kiểm tra cập nhật đầy đủ các mục theo từng ngày & cấu hình hệ thống.
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#090f1d] px-2.5 py-1.5 text-[11px] font-semibold text-sky-200 ring-1 ring-white/[0.08]">
              <Globe2 className="h-3.5 w-3.5 text-sky-400" />
              <span>{regionMeta.shortLabel}</span>
              <span className="text-slate-500">·</span>
              <span>{stamp.dateLabel}</span>
            </div>
          </div>
        </div>

        {/* DAILY SYSTEM UPDATE CHECKER */}
        <div className="space-y-2.5 rounded-2xl border border-emerald-400/20 bg-[#101829] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                <h4 className="text-xs font-extrabold text-white">
                  Kiểm tra Cập nhật Hàng ngày
                </h4>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Theo dõi từng ngày xem các hệ thống Showbiz đã cập nhật đủ hay đang chờ đồng bộ.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleReCheckToday}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white/[0.08] px-2.5 text-[11px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.14] whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Kiểm tra lại</span>
              </button>
              <button
                type="button"
                disabled={syncing}
                onClick={() => handleRunFullDailySync(false)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-emerald-600 px-3 text-[11px] font-bold text-white hover:bg-emerald-500 disabled:opacity-50 whitespace-nowrap"
              >
                <Sparkles className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>Đồng bộ đủ hôm nay</span>
              </button>
            </div>
          </div>

          {/* Day History Switcher */}
          <div className="mobile-h-tabs gap-1.5">
            {dayLogs.map((log) => {
              const active = activeLog.dayKey === log.dayKey;
              const isToday = log.dayKey === stamp.dayKey;
              const allDone = log.completedCount >= log.totalCount;
              return (
                <button
                  key={log.dayKey}
                  type="button"
                  onClick={() => setSelectedDayKey(log.dayKey)}
                  className={`inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                    active
                      ? 'bg-emerald-500/25 text-white ring-1 ring-emerald-400/45'
                      : 'bg-[#090f1d] text-slate-400 ring-1 ring-white/[0.06] hover:text-slate-200'
                  }`}
                >
                  <Calendar className="h-3 w-3 shrink-0" />
                  <span>{isToday ? `Hôm nay (${log.dateLabel})` : log.dateLabel}</span>
                  <span
                    className={`rounded px-1 text-[9.5px] font-bold tabular-nums ${
                      allDone
                        ? 'bg-emerald-500/25 text-emerald-200'
                        : 'bg-amber-500/25 text-amber-200'
                    }`}
                  >
                    {log.completedCount}/{log.totalCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Progress Bar */}
          <div className="rounded-xl bg-[#090f1d] p-2.5 ring-1 ring-white/[0.06]">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-200">
                Tiến độ cập nhật · {activeLog.dateLabel}
              </span>
              <span
                className={`font-extrabold tabular-nums ${
                  pct === 100 ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {activeLog.completedCount}/{activeLog.totalCount} mục ({pct}%)
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  pct === 100
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                    : 'bg-gradient-to-r from-amber-500 to-sky-400'
                }`}
                style={{ width: `${Math.max(4, pct)}%` }}
              />
            </div>
            {isViewingToday && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-400">
                <span>
                  {pct === 100
                    ? 'Tất cả hệ thống hôm nay đã cập nhật đầy đủ và lưu bền vững.'
                    : 'Một số mục chưa có dữ liệu mới trong ngày — bấm "Đồng bộ đủ hôm nay" để chạy ngay.'}
                </span>
                <button
                  type="button"
                  disabled={syncing}
                  onClick={() => handleRunFullDailySync(true)}
                  className="font-semibold text-sky-300 hover:text-sky-200 underline-offset-2 hover:underline"
                >
                  Ép làm mới toàn bộ
                </button>
              </div>
            )}
          </div>

          {/* Module Status Checklist */}
          <div className="space-y-1.5">
            {activeLog.modules.map((mod) => {
              const targetTab = moduleTabById.get(mod.id);
              return (
                <div
                  key={mod.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#090f1d] px-3 py-2 ring-1 ring-white/[0.06]"
                >
                  <div className="flex min-w-0 items-start gap-2">
                    {mod.updated ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-white">
                          {mod.label}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9.5px] font-bold ${
                            mod.updated
                              ? 'bg-emerald-500/18 text-emerald-200'
                              : 'bg-amber-500/18 text-amber-200'
                          }`}
                        >
                          {mod.updated ? 'Đã cập nhật' : 'Đang chờ'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-400">
                        {mod.detail}
                      </p>
                    </div>
                  </div>
                  {targetTab && (
                    <button
                      type="button"
                      onClick={() => onJumpToTab(targetTab)}
                      className="inline-flex min-h-[30px] shrink-0 items-center gap-0.5 rounded-lg bg-white/[0.06] px-2 text-[10.5px] font-semibold text-slate-200 hover:bg-white/[0.12] whitespace-nowrap"
                    >
                      <span>Mở</span>
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* PHONE PREFERENCES & AI CONFIG SHORTCUT */}
        <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#101829] p-3">
          <h4 className="text-xs font-extrabold text-slate-100">
            Tùy chọn Điện thoại & Cấu hình AI
          </h4>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-[#090f1d] px-3 py-2.5 ring-1 ring-white/[0.06]">
            <div>
              <div className="text-xs font-semibold text-white">
                Ẩn bớt tin Drama / Scandal nặng
              </div>
              <div className="text-[10.5px] text-slate-400">
                Ưu tiên bảng tin âm nhạc, BXH và tương tác tích cực trên điện thoại.
              </div>
            </div>
            <input
              type="checkbox"
              checked={Boolean(phone.hideDrama)}
              onChange={(e) =>
                onUpdatePhone((prev) => ({
                  ...prev,
                  hideDrama: e.target.checked,
                  stateRevision: (prev.stateRevision || 0) + 1,
                }))
              }
              className="h-4 w-4 accent-emerald-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-[#090f1d] px-3 py-2.5 ring-1 ring-white/[0.06]">
            <div>
              <div className="text-xs font-semibold text-white">
                Tự lưu ghi nhớ tương tác NPC từ Điện thoại
              </div>
              <div className="text-[10.5px] text-slate-400">
                Đồng bộ tin nhắn, bình luận và sự kiện điện thoại vào ký ức nhân vật.
              </div>
            </div>
            <input
              type="checkbox"
              checked={phone.autoSaveNpcMemory !== false}
              onChange={(e) =>
                onUpdatePhone((prev) => ({
                  ...prev,
                  autoSaveNpcMemory: e.target.checked,
                  stateRevision: (prev.stateRevision || 0) + 1,
                }))
              }
              className="h-4 w-4 accent-emerald-500"
            />
          </label>

          <button
            type="button"
            onClick={onOpenAiConfig}
            className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl bg-indigo-500/15 px-3 py-2 text-left ring-1 ring-indigo-400/30 hover:bg-indigo-500/25"
          >
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-indigo-300" />
              <div>
                <div className="text-xs font-bold text-indigo-100">
                  Mở Cấu hình AI Điện thoại & Giao diện Hình nền
                </div>
                <div className="text-[10.5px] text-indigo-200/75">
                  Tùy chỉnh API riêng cho Điện thoại, tên nghệ danh hiển thị & hình nền.
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-indigo-300" />
          </button>
        </div>
      </div>
    );
  },
);
ShowbizSettingsApp.displayName = 'ShowbizSettingsApp';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Disc3,
  DollarSign,
  FileAudio,
  FileText,
  Globe2,
  Headphones,
  ImagePlus,
  ListMusic,
  Loader2,
  Megaphone,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Rocket,
  Sparkles,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizDistributionPlatform,
  ShowbizDistributionRecord,
  ShowbizLyricBarPresetId,
  ShowbizMusicRelease,
  ShowbizMusicReleaseType,
  ShowbizPhonePost,
  ShowbizPhoneState,
  ShowbizReleaseTrackItem,
  ShowbizStudioWavFile,
  ShowbizVisualImageMeta,
} from '../types/ark';
import { hasImageGeneratorConfigured } from '../types/ark';
import { formatCompactCountDot, formatUsdStandard } from '../utils/currencyFormat';
import {
  ensureShowbizEconomyState,
  formatVisualImageMetaSummary,
  refreshShowbizChartsAndMarket,
  updateShowbizStudioWavFile,
} from '../utils/showbizEconomy';
import {
  composeAndGenerateMusicCoverWithAi,
  compressMusicCoverBundle,
  evaluateMainShowbizFame,
  generateMusicFanReactionsWithAi,
  getStoryClockCompactLabel,
  syncYoutubeSubLeaderboard,
} from '../utils/showbizMediaEngine';
import { getShowbizMcProfile, makeShowbizHandle } from '../utils/showbizPhone';
import {
  buildRegionSpotifyCharts,
  ensureReleasePerTrackStats,
  getMusicReleaseProjectLabel,
  getShowbizRegionMeta,
  resolveActiveFourBarFocus,
  resolveShowbizRegion,
  SHOWBIZ_LYRIC_BAR_PRESETS,
  sliceLyricsIntoFourBarBlocks,
} from '../utils/showbizRegionEngine';
import {
  resolveMusicGenreProfile,
  SHOWBIZ_MUSIC_GENRE_LABELS,
  SHOWBIZ_MUSIC_GENRES,
} from '../utils/showbizMusicGenres';
import {
  buildDailyRevenueStoryBridgePrompt,
  syncDailyMusicRevenueReport,
} from '../utils/showbizRevenueEngine';
import { getStoryClockStamp } from '../utils/storyClock';
import { syncShowbizEcosystemFull } from '../utils/showbizSyncEngine';

interface ShowbizDistributorAppProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  preselectedWavId?: string | null;
  onClearPreselectedWav?: () => void;
  onUpdatePhone: (
    updater: (prev: ShowbizPhoneState) => ShowbizPhoneState,
  ) => void;
  onBridgeToStory: (
    storyPrompt: string,
    options?: { autoSend?: boolean },
  ) => void;
  onOpenSpotify?: () => void;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

const DISTRIBUTOR_PRESETS = [
  'Independent Self-Release',
  'DistroKid',
  'AWAL / Sony Orchard',
  'UnitedMasters',
  'Interscope / UMG',
  'Empire Distribution',
];

const RELEASE_TYPE_LABELS: Record<ShowbizMusicReleaseType, string> = {
  single: 'Single',
  mv: 'MV Official',
  ep: 'EP / Mini Album',
  mixtape: 'Mixtape',
  album: 'Album (LP)',
  demo: 'Demo / SoundCloud Cut',
  live: 'Live Session',
};

const GENRE_PRESETS = SHOWBIZ_MUSIC_GENRE_LABELS;

interface DraftEpTrack {
  id: string;
  title: string;
  featuredArtist: string;
  description: string;
  lyrics: string;
  lyricBarPresetId: ShowbizLyricBarPresetId;
  lyricBarFocusText: string;
}

function createDraftEpTrack(seedIndex: number): DraftEpTrack {
  return {
    id: `draft_tr_${Date.now()}_${seedIndex}_${Math.random().toString(36).slice(2, 6)}`,
    title: '',
    featuredArtist: '',
    description: '',
    lyrics: '',
    lyricBarPresetId: 'hook_4',
    lyricBarFocusText: '',
  };
}

function createInitialEpTrackDrafts(): DraftEpTrack[] {
  return [createDraftEpTrack(1), createDraftEpTrack(2), createDraftEpTrack(3)];
}

export const ShowbizDistributorApp: React.FC<ShowbizDistributorAppProps> =
  React.memo(
    ({
      state,
      phone,
      preselectedWavId,
      onClearPreselectedWav,
      onUpdatePhone,
      onBridgeToStory,
      onOpenSpotify,
      onShowBanner,
    }) => {
      const mc = useMemo(
        () => getShowbizMcProfile(state),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [
          state.player,
          state.companions,
          state.activeCompanionId,
          state.activeStoryCompanionId,
          state.showbizPhone?.customDisplayName,
          state.showbizPhone?.customHandle,
        ],
      );

      const activeRegion = useMemo(
        () => resolveShowbizRegion(state, phone),
        [state, phone],
      );
      const regionMeta = useMemo(
        () => getShowbizRegionMeta(activeRegion),
        [activeRegion],
      );
      const fame = useMemo(
        () => evaluateMainShowbizFame(state, phone),
        [state, phone],
      );
      const clockLabel = getStoryClockCompactLabel(state);
      const canGenImages = hasImageGeneratorConfigured(state.config);
      const [distroTab, setDistroTab] = useState<'publish' | 'daily_revenue' | 'history'>('publish');
      const [selectedRevDayKey, setSelectedRevDayKey] = useState<string>('');
      const [expandedRevReleaseId, setExpandedRevReleaseId] = useState<string>('');

      const dailyRevenueReports = phone.dailyRevenueReports || [];
      const currentStamp = useMemo(
        () => getStoryClockStamp(state.memory?.storyClock),
        [state.memory?.storyClock],
      );

      // Tự động tạo báo cáo doanh thu ngày hôm nay khi mở tab Doanh thu hàng ngày
      const didAutoRevSyncRef = useRef<string>('');
      useEffect(() => {
        if (distroTab !== 'daily_revenue') return;
        const key = `${currentStamp.dayKey}|${(phone.musicReleases || []).length}`;
        if (didAutoRevSyncRef.current === key) return;
        didAutoRevSyncRef.current = key;
        const hasToday = dailyRevenueReports.some(
          (r) => r.dayKey === currentStamp.dayKey,
        );
        if (!hasToday || phone.lastDailyRevenueDayKey !== currentStamp.dayKey) {
          onUpdatePhone((prev) =>
            syncDailyMusicRevenueReport(state, prev, {
              creditToBank: false,
              forceRecalc: false,
            }).nextPhone,
          );
        }
      }, [
        distroTab,
        currentStamp.dayKey,
        dailyRevenueReports,
        phone.lastDailyRevenueDayKey,
        phone.musicReleases,
        state,
        onUpdatePhone,
      ]);

      const activeDailyReport = useMemo(() => {
        if (dailyRevenueReports.length === 0) return null;
        if (selectedRevDayKey) {
          const hit = dailyRevenueReports.find((r) => r.dayKey === selectedRevDayKey);
          if (hit) return hit;
        }
        return (
          dailyRevenueReports.find((r) => r.dayKey === currentStamp.dayKey) ||
          dailyRevenueReports[0]
        );
      }, [dailyRevenueReports, selectedRevDayKey, currentStamp.dayKey]);

      const handleRecalcDailyRevenue = () => {
        let bannerText = '';
        onUpdatePhone((prev) => {
          const res = syncDailyMusicRevenueReport(state, prev, {
            creditToBank: false,
            forceRecalc: true,
          });
          bannerText = res.summary;
          return res.nextPhone;
        });
        setSelectedRevDayKey(currentStamp.dayKey);
        if (bannerText) onShowBanner?.(bannerText, 'info');
      };

      const handleCreditDailyRevenueToBank = () => {
        let bannerText = '';
        onUpdatePhone((prev) => {
          const res = syncDailyMusicRevenueReport(state, prev, {
            creditToBank: true,
            forceRecalc: false,
          });
          bannerText = res.summary;
          return res.nextPhone;
        });
        if (bannerText) onShowBanner?.(bannerText, 'info');
      };

      // Form state
      const [title, setTitle] = useState('');
      const [releaseType, setReleaseType] =
        useState<ShowbizMusicReleaseType>('single');
      const [genre, setGenre] = useState(
        activeRegion === 'us_west_global'
          ? 'West Coast Hip-Hop / R&B'
          : 'Pop / Alt-Pop',
      );
      const [distributor, setDistributor] = useState('DistroKid');
      const [description, setDescription] = useState('');
      const [lyrics, setLyrics] = useState('');
      const [lyricBarPresetId, setLyricBarPresetId] =
        useState<ShowbizLyricBarPresetId>('hook_4');
      const [lyricBarFocusText, setLyricBarFocusText] = useState('');
      const [coverAvatarData, setCoverAvatarData] = useState<
        string | undefined
      >(undefined);
      const [coverThumbData, setCoverThumbData] = useState<string | undefined>(
        undefined,
      );
      const [coverDescription, setCoverDescription] = useState('');
      const [coverColors, setCoverColors] = useState('');
      const [coverStyle, setCoverStyle] = useState('');
      const [coverKeyDetails, setCoverKeyDetails] = useState('');
      const [featuringArtist, setFeaturingArtist] = useState('');
      const [featuringRole, setFeaturingRole] = useState('');
      const [coverPrompt, setCoverPrompt] = useState('');

      // Multi-track EP / Mini Album state
      const [epTracks, setEpTracks] = useState<DraftEpTrack[]>(() =>
        createInitialEpTrackDrafts(),
      );
      const [expandedTrackId, setExpandedTrackId] = useState<string>('');

      const isEpMode =
        releaseType === 'ep' ||
        releaseType === 'mixtape' ||
        releaseType === 'album';

      const activeExpandedTrackId = useMemo(() => {
        if (!epTracks.length) return '';
        if (expandedTrackId && epTracks.some((t) => t.id === expandedTrackId)) {
          return expandedTrackId;
        }
        return epTracks[0].id;
      }, [epTracks, expandedTrackId]);

      const [platforms, setPlatforms] = useState<
        Record<ShowbizDistributionPlatform, boolean>
      >({
        youtube: true,
        spotify: true,
        billboard: true,
        insta: true,
      });

      const [uploadingCover, setUploadingCover] = useState(false);
      const [generatingCover, setGeneratingCover] = useState(false);
      const [distributing, setDistributing] = useState(false);
      const [syncingEco, setSyncingEco] = useState(false);
      const [selectedWavId, setSelectedWavId] = useState<string>('');

      const studioWavFiles = useMemo(
        () => phone.economy?.studioWavFiles || [],
        [phone.economy?.studioWavFiles],
      );
      const selectedWav: ShowbizStudioWavFile | undefined = useMemo(
        () => studioWavFiles.find((w) => w.id === selectedWavId),
        [studioWavFiles, selectedWavId],
      );

      const handleSelectStudioWav = (wavId: string) => {
        setSelectedWavId(wavId);
        const wav = studioWavFiles.find((w) => w.id === wavId);
        if (!wav) return;
        setTitle(wav.title);
        if (wav.genre) setGenre(wav.genre);
        if (wav.lyrics) {
          setLyrics(wav.lyrics);
          setLyricBarFocusText('');
        }
        if (wav.coverAvatarData || wav.coverThumbData) {
          setCoverAvatarData(wav.coverAvatarData || wav.coverThumbData);
          setCoverThumbData(wav.coverThumbData || wav.coverAvatarData);
        }
        if (wav.coverDescription) {
          setCoverDescription(wav.coverDescription);
        }
        if (wav.featuringArtist) {
          setFeaturingArtist(wav.featuringArtist);
          setFeaturingRole(wav.featuringRole || '');
        }
        if (wav.arrangementNote && !description.trim()) {
          setDescription(
            `File master ${wav.fileName} (${wav.audioQualityScore}/100 điểm âm thanh · ${wav.arrangementNote})`,
          );
        } else if (!description.trim()) {
          setDescription(
            `Bản thu ${wav.fileName} từ ${wav.studioNameSnapshot || 'Phòng thu Studio'} (${wav.audioQualityScore}/100 điểm âm thanh · ${wav.durationLabel}).`,
          );
        }
        if (
          releaseType === 'ep' ||
          releaseType === 'mixtape' ||
          releaseType === 'album'
        ) {
          setReleaseType('single');
        }
        onShowBanner?.(
          `Đã gán file ${wav.fileName} (${wav.audioQualityScore}/100 điểm) kèm full lyric${wav.coverAvatarData || wav.coverThumbData ? ' & ảnh bìa' : ''}${wav.featuringArtist ? ` · ft. ${wav.featuringArtist}` : ''} từ Phòng thu Studio.`,
          'info',
        );
      };

      useEffect(() => {
        if (!preselectedWavId) return;
        const wav = studioWavFiles.find((w) => w.id === preselectedWavId);
        if (wav) {
          handleSelectStudioWav(wav.id);
        }
        onClearPreselectedWav?.();
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [preselectedWavId]);

      const handleSyncEcosystem = () => {
        if (syncingEco) return;
        setSyncingEco(true);
        try {
          let summaryText = '';
          onUpdatePhone((prev) => {
            const res = syncShowbizEcosystemFull(state, prev, {
              refreshCharts: true,
              reason: 'distro_sync',
            });
            summaryText = res.summary;
            return res.nextPhone;
          });
          onShowBanner?.(`Đồng bộ 1 lượt xong: ${summaryText}`, 'info');
        } finally {
          setSyncingEco(false);
        }
      };

      const coverInputRef = useRef<HTMLInputElement | null>(null);

      const fourBarBlocks = useMemo(
        () => sliceLyricsIntoFourBarBlocks(lyrics),
        [lyrics],
      );
      const activeFourBarText = useMemo(() => {
        if (lyricBarFocusText.trim()) return lyricBarFocusText.trim();
        return resolveActiveFourBarFocus(lyrics, lyricBarPresetId);
      }, [lyricBarFocusText, lyrics, lyricBarPresetId]);

      const handleAddEpTrack = () => {
        if (epTracks.length >= 20) {
          onShowBanner?.('EP / Mini Album hỗ trợ tối đa 20 ca khúc.', 'err');
          return;
        }
        const next = createDraftEpTrack(epTracks.length + 1);
        setEpTracks((prev) => [...prev, next]);
        setExpandedTrackId(next.id);
      };

      const handleUpdateEpTrack = (
        id: string,
        patch: Partial<DraftEpTrack>,
      ) => {
        setEpTracks((prev) =>
          prev.map((tr) => (tr.id === id ? { ...tr, ...patch } : tr)),
        );
      };

      const handleRemoveEpTrack = (id: string) => {
        setEpTracks((prev) => {
          if (prev.length <= 1) return prev;
          return prev.filter((tr) => tr.id !== id);
        });
      };

      const handleMoveEpTrack = (index: number, direction: -1 | 1) => {
        setEpTracks((prev) => {
          const target = index + direction;
          if (target < 0 || target >= prev.length) return prev;
          const copy = [...prev];
          const [moved] = copy.splice(index, 1);
          copy.splice(target, 0, moved);
          return copy;
        });
      };

      const history = phone.distributionHistory || [];
      const totalRoyalties = useMemo(
        () =>
          (phone.musicReleases || []).reduce(
            (sum, r) => sum + (r.royaltyEarnedUsd || 0),
            0,
          ),
        [phone.musicReleases],
      );

      const togglePlatform = (key: ShowbizDistributionPlatform) => {
        setPlatforms((prev) => ({ ...prev, [key]: !prev[key] }));
      };

      const handlePickCover = async (file: File) => {
        setUploadingCover(true);
        try {
          const res = await compressMusicCoverBundle(file);
          if (!res.ok || !res.coverAvatarData) {
            onShowBanner?.(res.error || 'Không thể nén ảnh bìa.', 'err');
            return;
          }
          setCoverAvatarData(res.coverAvatarData);
          setCoverThumbData(res.coverThumbData || res.coverAvatarData);
          onShowBanner?.(
            `Đã chọn ảnh bìa + thumbnail nhẹ (~${res.approxKb || 16} KB).`,
            'info',
          );
        } finally {
          setUploadingCover(false);
        }
      };

      const handleGenCover = async () => {
        if (generatingCover) return;
        if (!title.trim()) {
          onShowBanner?.('Hãy nhập Tên sản phẩm trước khi tạo bìa AI.', 'err');
          return;
        }
        setGeneratingCover(true);
        try {
          const epPreviewDesc = isEpMode
            ? [
                description.trim(),
                epTracks
                  .map((t, i) =>
                    t.title.trim() ? `#${i + 1} ${t.title.trim()}` : '',
                  )
                  .filter(Boolean)
                  .join(', '),
              ]
                .filter(Boolean)
                .join(' — Tracks: ')
            : description.trim() || activeFourBarText || lyrics.slice(0, 200);
          const res = await composeAndGenerateMusicCoverWithAi(state, {
            title: title.trim(),
            genre: genre.trim() || 'Pop / R&B',
            releaseType,
            description: epPreviewDesc,
            artistName: mc.name,
          });
          setCoverPrompt(res.coverPrompt);
          if (!coverDescription.trim() && res.coverPrompt) {
            setCoverDescription(res.coverPrompt.slice(0, 260));
          }
          if (res.coverAvatarData) {
            setCoverAvatarData(res.coverAvatarData);
            try {
              const bundle = await compressMusicCoverBundle(res.coverAvatarData);
              setCoverThumbData(
                bundle.ok && bundle.coverThumbData
                  ? bundle.coverThumbData
                  : res.coverAvatarData,
              );
            } catch {
              setCoverThumbData(res.coverAvatarData);
            }
          }
          onShowBanner?.(res.note, 'info');
        } finally {
          setGeneratingCover(false);
        }
      };

      const handleDistributeNow = async () => {
        if (distributing) return;
        const cleanTitle = title.trim();
        if (!cleanTitle) {
          onShowBanner?.('Hãy nhập Tên ca khúc / sản phẩm trước khi phân phối.', 'err');
          return;
        }
        const selectedPlatforms = (
          Object.entries(platforms) as Array<
            [ShowbizDistributionPlatform, boolean]
          >
        )
          .filter(([, on]) => on)
          .map(([k]) => k);
        if (selectedPlatforms.length === 0) {
          onShowBanner?.('Hãy chọn ít nhất 1 nền tảng phát hành.', 'err');
          return;
        }

        setDistributing(true);
        try {
          const now = Date.now();
          let normalizedTracks: ShowbizReleaseTrackItem[] | undefined;
          let cleanLyrics = lyrics.trim();
          let focusText =
            lyricBarFocusText.trim() ||
            resolveActiveFourBarFocus(cleanLyrics, lyricBarPresetId);

          if (isEpMode) {
            const validDrafts = epTracks.filter(
              (tr) =>
                tr.title.trim().length > 0 ||
                tr.lyrics.trim().length > 0 ||
                tr.description.trim().length > 0,
            );
            if (validDrafts.length === 0) {
              onShowBanner?.(
                'Hãy nhập tên ít nhất 1 ca khúc trong Tracklist của EP / Mini Album.',
                'err',
              );
              setDistributing(false);
              return;
            }
            normalizedTracks = validDrafts.map((tr, idx) => {
              const trLyrics = tr.lyrics.trim();
              const trFocus =
                tr.lyricBarFocusText.trim() ||
                resolveActiveFourBarFocus(trLyrics, tr.lyricBarPresetId);
              const trDesc = tr.description.trim() || description.trim();
              return {
                id: `sb_tr_${now}_${idx + 1}_${Math.random().toString(36).slice(2, 5)}`,
                trackNumber: idx + 1,
                title: tr.title.trim() || `Track ${idx + 1}`,
                ...(tr.featuredArtist.trim()
                  ? { featuredArtist: tr.featuredArtist.trim() }
                  : {}),
                ...(trDesc ? { description: trDesc } : {}),
                ...(trLyrics ? { lyrics: trLyrics } : {}),
                lyricBarPresetId: tr.lyricBarPresetId,
                ...(trFocus ? { lyricBarFocusText: trFocus } : {}),
              };
            });

            // Compose top-level compatibility summary so legacy views & POV bridges always see full lyrics
            cleanLyrics = normalizedTracks
              .map((tr) =>
                tr.lyrics
                  ? `[Track #${String(tr.trackNumber).padStart(2, '0')} — ${tr.title}]\n${tr.lyrics}`
                  : '',
              )
              .filter(Boolean)
              .join('\n\n')
              .slice(0, 12000);
            const firstFocusTrack = normalizedTracks.find(
              (tr) => tr.lyricBarFocusText,
            );
            focusText = firstFocusTrack?.lyricBarFocusText || '';
          }

          const composedCoverMeta: ShowbizVisualImageMeta | undefined = (() => {
            const m: ShowbizVisualImageMeta = {
              objectType: `Ảnh bìa ${RELEASE_TYPE_LABELS[releaseType]} "${cleanTitle}"`,
              ...(coverColors.trim() ? { colors: coverColors.trim().slice(0, 120) } : {}),
              ...(coverStyle.trim() ? { styleOrMaterial: coverStyle.trim().slice(0, 140) } : {}),
              ...(coverKeyDetails.trim()
                ? { keyDetails: coverKeyDetails.trim().slice(0, 220) }
                : {}),
              ...(coverDescription.trim()
                ? { caption: coverDescription.trim().slice(0, 220) }
                : coverPrompt.trim()
                  ? { caption: coverPrompt.trim().slice(0, 220) }
                  : {}),
            };
            return m.colors || m.styleOrMaterial || m.keyDetails || m.caption ? m : undefined;
          })();
          const fullCoverDesc =
            formatVisualImageMetaSummary(
              composedCoverMeta,
              coverDescription.trim() || coverPrompt.trim(),
            ) || coverDescription.trim();

          const draftRelease: ShowbizMusicRelease = {
            id: `sb_rel_${now}_${Math.random().toString(36).slice(2, 6)}`,
            title: cleanTitle,
            releaseType,
            genre: genre.trim() || 'Pop / R&B',
            artistName: mc.name,
            artistHandle: mc.handle || makeShowbizHandle(mc.name),
            description: description.trim(),
            ...(normalizedTracks && normalizedTracks.length > 0
              ? { tracks: normalizedTracks }
              : {}),
            ...(cleanLyrics ? { lyrics: cleanLyrics } : {}),
            lyricBarPresetId:
              normalizedTracks?.[0]?.lyricBarPresetId || lyricBarPresetId,
            ...(focusText ? { lyricBarFocusText: focusText } : {}),
            distributorName: distributor.trim() || 'Independent',
            distributedPlatforms: selectedPlatforms,
            ...(coverAvatarData ? { coverAvatarData } : {}),
            ...(coverThumbData || coverAvatarData
              ? { coverThumbData: coverThumbData || coverAvatarData }
              : {}),
            ...(fullCoverDesc ? { coverDescription: fullCoverDesc.slice(0, 420) } : {}),
            ...(composedCoverMeta ? { coverMeta: composedCoverMeta } : {}),
            ...(featuringArtist.trim()
              ? { featuringArtist: featuringArtist.trim().slice(0, 80) }
              : {}),
            ...(featuringRole.trim()
              ? { featuringRole: featuringRole.trim().slice(0, 140) }
              : {}),
            ...(coverPrompt.trim() ? { coverPrompt: coverPrompt.trim() } : {}),
            viewsCount: 0,
            likesCount: 0,
            sharesCount: 0,
            comments: [],
            createdAt: now,
            storyTimeLabel: clockLabel,
            lastRefreshedAt: now,
          };

          const reactRes = await generateMusicFanReactionsWithAi(
            state,
            phone,
            draftRelease,
            { isInitialUpload: true },
          );

          // EP nhiều bài có tổng lượt stream chia đều qua nhiều track hơn Single một chút (nhưng vẫn bám sát tầm fame thật)
          const epTrackMultiplier =
            normalizedTracks && normalizedTracks.length > 1
              ? 1 + Math.min(0.65, (normalizedTracks.length - 1) * 0.14)
              : 1;

          // Tính lượt stream Spotify & tiền bản quyền thực tế bám đúng tầm fame (KHÔNG bơm ảo)
          const spotifyEnabled = selectedPlatforms.includes('spotify');
          const spotifyInitialStreams = spotifyEnabled
            ? Math.max(
                180,
                Math.round(
                  (reactRes.deltaViews * 0.72 +
                    fame.spotifyMonthlyListeners * 0.045) *
                    epTrackMultiplier,
                ),
              )
            : 0;
          const spotifyDailyStreams = spotifyEnabled
            ? Math.max(60, Math.round(spotifyInitialStreams * 0.28))
            : 0;
          const spotifyMonthlyDelta = spotifyEnabled
            ? Math.max(12, Math.round(spotifyInitialStreams * 0.18))
            : 0;

          const wavQualityMult = selectedWav
            ? selectedWav.audioQualityScore >= 88
              ? 1.28
              : selectedWav.audioQualityScore >= 76
                ? 1.15
                : 1.05
            : 1;
          const boostedSpotifyStreams = Math.round(
            spotifyInitialStreams * wavQualityMult,
          );
          const boostedDailyStreams = Math.round(
            spotifyDailyStreams * wavQualityMult,
          );
          const boostedViews = Math.round(reactRes.deltaViews * wavQualityMult);

          // Doanh thu royalty ước tính thực tế (~$0.0042 / stream Spotify + ~$0.0024 / view YouTube)
          const estRoyaltyUsd = Math.max(
            5,
            Math.round(
              boostedSpotifyStreams * 0.0042 + boostedViews * 0.0024,
            ),
          );

          const baseFinalizedRelease: ShowbizMusicRelease = {
            ...draftRelease,
            viewsCount: selectedPlatforms.includes('youtube')
              ? boostedViews
              : Math.round(boostedViews * 0.35),
            likesCount: reactRes.deltaLikes,
            sharesCount: reactRes.deltaShares,
            trendingRank: reactRes.trendingRank,
            fanBuzzSummary: reactRes.fanBuzzSummary,
            comments: reactRes.newComments,
            spotifyStreams: boostedSpotifyStreams,
            spotifyDailyStreams: boostedDailyStreams,
            royaltyEarnedUsd: estRoyaltyUsd,
            royaltyPaidUsd: estRoyaltyUsd,
            ...(selectedWav
              ? {
                  sourceWavId: selectedWav.id,
                  sourceWavFileName: selectedWav.fileName,
                  audioQualityScore: selectedWav.audioQualityScore,
                }
              : {}),
            lastRefreshedAt: Date.now(),
          };
          const finalizedRelease: ShowbizMusicRelease =
            baseFinalizedRelease.tracks && baseFinalizedRelease.tracks.length > 0
              ? {
                  ...baseFinalizedRelease,
                  tracks: ensureReleasePerTrackStats(baseFinalizedRelease),
                }
              : baseFinalizedRelease;

          const distRecord: ShowbizDistributionRecord = {
            id: `sb_dist_${now}`,
            releaseId: finalizedRelease.id,
            title: finalizedRelease.title,
            artistName: finalizedRelease.artistName,
            distributorName: finalizedRelease.distributorName || 'Independent',
            platforms: selectedPlatforms,
            publishedAt: now,
            status: 'live',
            estimatedRoyaltyUsd: estRoyaltyUsd,
            region: activeRegion,
            ...(coverAvatarData ? { coverAvatarData } : {}),
            ...(coverThumbData || coverAvatarData
              ? { coverThumbData: coverThumbData || coverAvatarData }
              : {}),
            ...(fullCoverDesc ? { coverDescription: fullCoverDesc.slice(0, 420) } : {}),
            ...(composedCoverMeta ? { coverMeta: composedCoverMeta } : {}),
            ...(featuringArtist.trim()
              ? { featuringArtist: featuringArtist.trim().slice(0, 80) }
              : {}),
            ...(featuringRole.trim()
              ? { featuringRole: featuringRole.trim().slice(0, 140) }
              : {}),
            ...(cleanLyrics ? { lyrics: cleanLyrics } : {}),
            ...(normalizedTracks && normalizedTracks.length > 0
              ? { trackCount: normalizedTracks.length }
              : {}),
            ...(selectedWav
              ? {
                  sourceWavId: selectedWav.id,
                  sourceWavFileName: selectedWav.fileName,
                }
              : {}),
          };

          onUpdatePhone((prev) => {
            const nextReleases = [
              finalizedRelease,
              ...(prev.musicReleases || []),
            ].slice(0, 45);

            // Optional Insta PR Promo Post
            let nextPosts = prev.posts || [];
            if (selectedPlatforms.includes('insta')) {
              const epTrackPromo =
                normalizedTracks && normalizedTracks.length > 0
                  ? `\n\nTracklist (${normalizedTracks.length} bài):\n${normalizedTracks
                      .slice(0, 8)
                      .map(
                        (tr) =>
                          `${String(tr.trackNumber).padStart(2, '0')}. ${tr.title}${tr.featuredArtist ? ` (feat. ${tr.featuredArtist})` : ''}`,
                      )
                      .join('\n')}`
                  : '';
              const quoteExcerpt =
                !epTrackPromo && focusText
                  ? `\n\n"${focusText.split(/\r?\n/).slice(0, 2).join(' / ')}"`
                  : '';
              const platformListText = selectedPlatforms
                .filter((p) => p !== 'insta')
                .map((p) =>
                  p === 'spotify'
                    ? 'Spotify'
                    : p === 'youtube'
                      ? 'YouTube'
                      : 'Charts',
                )
                .join(' · ');
              const promoPost: ShowbizPhonePost = {
                id: `sb_post_dist_${now}`,
                authorId: 'mc',
                authorName: mc.name,
                authorHandle: mc.handle,
                authorAvatarData: mc.avatarData,
                authorRole: mc.role || 'Nghệ sĩ',
                authorType: 'artist',
                verified:
                  fame.youtubeSubscribers >= 100_000 ||
                  fame.instaFollowers >= 250_000,
                isMc: true,
                isDrama: false,
                content: `🎧 "${finalizedRelease.title}"${finalizedRelease.featuringArtist ? ` (ft. ${finalizedRelease.featuringArtist})` : ''} (${RELEASE_TYPE_LABELS[releaseType]}${normalizedTracks && normalizedTracks.length > 0 ? ` · ${normalizedTracks.length} track` : ''} · ${finalizedRelease.genre}) đã chính thức phát hành trên ${platformListText || 'các nền tảng số'} qua ${finalizedRelease.distributorName}!${epTrackPromo}${quoteExcerpt}`,
                ...(coverAvatarData ? { imageData: coverAvatarData } : {}),
                ...(coverThumbData || coverAvatarData
                  ? { coverThumbData: coverThumbData || coverAvatarData }
                  : {}),
                ...(fullCoverDesc ? { imageCaption: fullCoverDesc.slice(0, 220) } : {}),
                ...(composedCoverMeta ? { imageMeta: composedCoverMeta } : {}),
                locationTag: regionMeta.hubs[0] || regionMeta.shortLabel,
                hashtags: [
                  '#NewMusic',
                  ...(normalizedTracks && normalizedTracks.length > 0
                    ? [
                        releaseType === 'mixtape'
                          ? '#NewMixtape'
                          : releaseType === 'album'
                            ? '#NewAlbum'
                            : '#NewEP',
                      ]
                    : []),
                  `#${cleanTitle.replace(/[^a-zA-Z0-9]/g, '').slice(0, 18) || 'Release'}`,
                ],
                likes: Math.max(12, Math.round(reactRes.deltaLikes * 0.45)),
                shares: Math.max(2, Math.round(reactRes.deltaShares * 0.4)),
                comments: [],
                createdAt: now,
              };
              nextPosts = [promoPost, ...nextPosts].slice(0, 60);
            }

            const phoneWithReleases: ShowbizPhoneState = {
              ...prev,
              activeRegion,
              musicReleases: nextReleases,
              posts: nextPosts,
              distributionHistory: [
                distRecord,
                ...(prev.distributionHistory || []),
              ].slice(0, 30),
            };

            const syncedYt = syncYoutubeSubLeaderboard(state, phoneWithReleases, {
              youtubeDelta: selectedPlatforms.includes('youtube')
                ? reactRes.deltaYoutubeSubs
                : 0,
              instaDelta: reactRes.deltaInstaFollowers,
              spotifyDelta: spotifyMonthlyDelta,
            });

            const phoneWithStats: ShowbizPhoneState = {
              ...phoneWithReleases,
              creatorStats: syncedYt.creatorStats,
              youtubeSubLeaderboard: syncedYt.leaderboard,
              lastYoutubeBoardUpdatedAt: syncedYt.updatedAt,
            };

            const nextSpotifyCharts = buildRegionSpotifyCharts(
              state,
              phoneWithStats,
            );

            // Sync Economy: add Royalty payout + Catalog item + refresh 1-100 charts (anti-privilege)
            let nextEconomy = ensureShowbizEconomyState(state, phoneWithStats);
            const catalogValueUsd = Math.max(
              500,
              Math.round(estRoyaltyUsd * 18 + spotifyInitialStreams * 0.04),
            );
            nextEconomy = {
              ...nextEconomy,
              personalBalanceUsd:
                nextEconomy.personalBalanceUsd + estRoyaltyUsd,
              equipmentCatalog: [
                {
                  id: `sb_eq_master_${finalizedRelease.id}`,
                  name: `Master Bản quyền: "${finalizedRelease.title}"`,
                  category: 'catalog' as const,
                  estimatedValueUsd: catalogValueUsd,
                  note: `Phân phối qua ${finalizedRelease.distributorName} (${selectedPlatforms.join(', ')})`,
                },
                ...(nextEconomy.equipmentCatalog || []),
              ].slice(0, 40),
              transactions: [
                {
                  id: `sb_tx_roy_${now}`,
                  account: 'personal' as const,
                  type: 'income' as const,
                  amountUsd: estRoyaltyUsd,
                  title: `Royalty phát hành "${finalizedRelease.title}"`,
                  note: `${finalizedRelease.distributorName || 'Distributor'} · ${clockLabel}`,
                  createdAt: now,
                },
                ...(nextEconomy.transactions || []),
              ].slice(0, 60),
            };

            if (selectedWav) {
              nextEconomy = updateShowbizStudioWavFile(nextEconomy, selectedWav.id, {
                releasedToDistro: true,
                releaseId: finalizedRelease.id,
                lyrics: cleanLyrics || selectedWav.lyrics,
                ...(coverAvatarData ? { coverAvatarData } : {}),
                ...(coverThumbData ? { coverThumbData } : {}),
                ...(fullCoverDesc ? { coverDescription: fullCoverDesc.slice(0, 420) } : {}),
                ...(composedCoverMeta ? { coverMeta: composedCoverMeta } : {}),
                ...(featuringArtist.trim() ? { featuringArtist: featuringArtist.trim() } : {}),
                ...(featuringRole.trim() ? { featuringRole: featuringRole.trim() } : {}),
              });
            }

            if (selectedPlatforms.includes('billboard')) {
              nextEconomy = refreshShowbizChartsAndMarket(
                state,
                { ...phoneWithStats, economy: nextEconomy },
                'charts',
              );
            }

            const baseDistributedPhone: ShowbizPhoneState = {
              ...phoneWithStats,
              spotifyCharts: nextSpotifyCharts,
              lastSpotifyUpdatedAt: Date.now(),
              economy: nextEconomy,
            };

            // Đồng bộ chéo ngay sau phát hành để BXH Billboard/Spotify/YT/News/MXH/Bank khớp hoàn toàn
            return syncShowbizEcosystemFull(state, baseDistributedPhone, {
              refreshCharts: false,
              reason: 'post_distribution',
            }).nextPhone;
          });

          setTitle('');
          setDescription('');
          setLyrics('');
          setLyricBarFocusText('');
          setLyricBarPresetId('hook_4');
          setCoverAvatarData(undefined);
          setCoverThumbData(undefined);
          setCoverDescription('');
          setFeaturingArtist('');
          setFeaturingRole('');
          setCoverPrompt('');
          setSelectedWavId('');
          if (isEpMode) {
            const freshTracks = createInitialEpTrackDrafts();
            setEpTracks(freshTracks);
            setExpandedTrackId(freshTracks[0].id);
          }

          const projLabel = getMusicReleaseProjectLabel(releaseType);
          onShowBanner?.(
            `Đã phân phối ${normalizedTracks && normalizedTracks.length > 0 ? `${projLabel} "${cleanTitle}" (${normalizedTracks.length} track tách chỉ số & BXH riêng)` : `"${cleanTitle}"`}${featuringArtist.trim() ? ` ft. ${featuringArtist.trim()}` : ''}${selectedWav ? ` (từ ${selectedWav.fileName})` : ''} lên ${selectedPlatforms.length} nền tảng · +${formatCompactCountDot(boostedSpotifyStreams)} stream Spotify · Royalty đầu kỳ ${formatUsdStandard(estRoyaltyUsd)}.`,
            'info',
          );
        } finally {
          setDistributing(false);
        }
      };

      const handleBridgeDistRecord = (rec: ShowbizDistributionRecord) => {
        const rel = (phone.musicReleases || []).find(
          (r) => r.id === rec.releaseId,
        );
        const featName = rel?.featuringArtist || rec.featuringArtist || '';
        const featRole = rel?.featuringRole || rec.featuringRole || '';
        const featStr = featName
          ? ` (ft. ${featName}${featRole ? ` · ${featRole}` : ''})`
          : '';
        const realCoverDesc = formatVisualImageMetaSummary(
          rel?.coverMeta || rec.coverMeta,
          rel?.coverDescription || rec.coverDescription || rel?.coverPrompt || '',
        );
        const fullLyrics = (rel?.lyrics || rec.lyrics || '').trim();
        const projLabel = getMusicReleaseProjectLabel(rel?.releaseType);
        const trackListLine =
          rel?.tracks && rel.tracks.length > 0
            ? `\nTracklist ${projLabel} (${rel.tracks.length} bài — mỗi track tính stream & BXH ca khúc ĐỘC LẬP, không gom cục):\n${rel.tracks
                .slice(0, 12)
                .map((t) => {
                  const tStats: string[] = [];
                  if (t.spotifyStreams) {
                    tStats.push(`${formatCompactCountDot(t.spotifyStreams)} stream`);
                  }
                  if (t.billboardCurrentRank) {
                    tStats.push(`Billboard #${t.billboardCurrentRank}`);
                  }
                  if (t.spotifyGlobalRank) {
                    tStats.push(`Spotify Global #${t.spotifyGlobalRank}`);
                  }
                  return `  #${t.trackNumber} "${t.title}"${t.featuredArtist ? ` ft. ${t.featuredArtist}` : ''}${tStats.length ? ` [${tStats.join(' · ')}]` : ''}${t.lyrics?.trim() ? `\n${t.lyrics.trim()}` : ''}`;
                })
                .join('\n')}`
            : '';
        const albumRankStr = rel?.albumChartCurrentRank
          ? `, BXH Album/Mixtape #${rel.albumChartCurrentRank}`
          : rel?.spotifyAlbumRank
            ? `, Spotify Top Albums #${rel.spotifyAlbumRank}`
            : '';
        onBridgeToStory(
          `[Phân phối nhạc đa nền tảng — ${rec.distributorName}${rec.sourceWavFileName ? ` · File ${rec.sourceWavFileName}` : ''}]\n` +
            `${mc.name} vừa chính thức phát hành "${rec.title}"${featStr}${rec.trackCount && rec.trackCount > 1 ? ` (${projLabel} ${rec.trackCount} track)` : ''} qua ${rec.distributorName} lên ${rec.platforms.join(', ')} tại thị trường ${regionMeta.shortLabel}.` +
            `${rel ? ` Ghi nhận hiện tại: ${formatCompactCountDot(rel.viewsCount)} view YouTube, ${formatCompactCountDot(rel.spotifyStreams || 0)} tổng stream Spotify${albumRankStr}${rel.billboardCurrentRank ? `, Track nổi bật Billboard Hot 100 #${rel.billboardCurrentRank}` : ''}${rel.audioQualityScore ? `, chất lượng phòng thu ${rel.audioQualityScore}/100` : ''}, doanh thu bản quyền ${formatUsdStandard(rel.royaltyEarnedUsd || rec.estimatedRoyaltyUsd)}.` : ''}` +
            (realCoverDesc
              ? `\nẢNH BÌA CHÍNH THỨC (PHẢI mô tả đúng nếu có nhắc, TUYỆT ĐỐI không tự bịa ảnh bìa khác): ${realCoverDesc}`
              : rec.coverAvatarData || rec.coverThumbData || rel?.coverAvatarData || rel?.coverThumbData
                ? `\nSản phẩm đã có ảnh bìa chính thức đính kèm trên hệ thống Showbiz Phone (giữ đúng concept "${rec.title}", không tự bịa hình ảnh trái ngược).`
                : '') +
            trackListLine +
            (!trackListLine && fullLyrics
              ? `\nTOÀN BỘ LỜI BÀI HÁT CHÍNH THỨC (FULL LYRICS — ĐẦY ĐỦ VERSE/CHORUS/BRIDGE):\n${fullLyrics}`
              : '') +
            `\nYÊU CẦU KHI CẮT CẢNH SANG NPC / KHÁN GIẢ / MXH NGHE NHẠC: Phân biệt rõ BXH Album/Mixtape với BXH từng ca khúc lẻ; để họ nghe TRỌN VẸN từng bài rồi phản ứng tự nhiên, đa sắc thái theo tính cách từng người (trích dẫn câu lyric ấn tượng, nhận xét vibe, giai điệu, phối khí, sản xuất âm nhạc và ảnh bìa thật). TUYỆT ĐỐI không tự bịa cuộc gặp gỡ chưa có với ${mc.name}.`,
          { autoSend: true },
        );
      };

      return (
        <div className="space-y-3">
          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void handlePickCover(file);
            }}
          />

          {/* Distributor Header */}
          <div className="rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-[#161936] via-[#101829] to-[#111b2c] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-sm">
                  <Rocket className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate text-sm font-extrabold text-white">
                      Phân phối nhạc · Multi-DSP
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-md bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200 ring-1 ring-indigo-400/30">
                      <Globe2 className="h-2.5 w-2.5" />
                      {regionMeta.shortLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-300 tabular-nums">
                    Phát hành 1 lần đồng bộ YouTube · Spotify · BXH · Ngân hàng · Tổng Royalty:{' '}
                    <strong className="text-emerald-300">
                      {formatUsdStandard(totalRoyalties)}
                    </strong>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={syncingEco}
                  onClick={handleSyncEcosystem}
                  title="Quét BXH Billboard/Spotify/YouTube và cập nhật lại toàn bộ doanh thu bản quyền Distro, Báo chí, MXH & Ngân hàng"
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-sky-500/20 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/30 whitespace-nowrap disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncingEco ? 'animate-spin' : ''}`} />
                  <span>Đồng bộ 1 lượt</span>
                </button>
                {onOpenSpotify && (
                  <button
                    type="button"
                    onClick={onOpenSpotify}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-emerald-500/20 px-2.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/35 hover:bg-emerald-500/30 whitespace-nowrap"
                  >
                    <Headphones className="h-3.5 w-3.5" />
                    <span>Mở Spotify</span>
                  </button>
                )}
              </div>
            </div>

            {/* Segmented Sub-Tabs: Phát hành / Doanh thu hàng ngày / Lịch sử */}
            <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-xl bg-[#090f1d] p-1 ring-1 ring-white/[0.06]">
              {(
                [
                  { id: 'publish', label: 'Phát hành mới', icon: Rocket },
                  { id: 'daily_revenue', label: 'Doanh thu ngày', icon: BarChart3 },
                  { id: 'history', label: `Lịch sử (${history.length})`, icon: Radio },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = distroTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDistroTab(tab.id)}
                    className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg px-2 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-indigo-500/28 text-white ring-1 ring-inset ring-indigo-400/45'
                        : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* DAILY REVENUE TAB */}
          {distroTab === 'daily_revenue' && (
            <div className="space-y-2.5">
              {/* Day Switcher + Actions */}
              <div className="rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-[#0e1f23] via-[#101829] to-[#0f172a] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <DollarSign className="h-4 w-4 text-emerald-300 shrink-0" />
                      <h4 className="truncate text-xs font-extrabold text-white">
                        Doanh thu Phân phối Âm nhạc Hàng ngày
                      </h4>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      Theo dõi chi tiết theo từng ngày, bản phát hành (single/EP/album/track lẻ) & nền tảng.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleRecalcDailyRevenue}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white/[0.08] px-2.5 text-[11px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.14] whitespace-nowrap"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Cập nhật số liệu</span>
                    </button>
                    {activeDailyReport &&
                      activeDailyReport.dayKey === currentStamp.dayKey && (
                        <button
                          type="button"
                          disabled={
                            activeDailyReport.creditedToBalance ||
                            activeDailyReport.totalUsd < 0.5
                          }
                          onClick={handleCreditDailyRevenueToBank}
                          className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                            activeDailyReport.creditedToBalance
                              ? 'bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/30 opacity-85'
                              : 'bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-45'
                          }`}
                        >
                          {activeDailyReport.creditedToBalance ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Đã chốt vào Bank</span>
                            </>
                          ) : (
                            <>
                              <Wallet className="h-3.5 w-3.5" />
                              <span>Chốt về Ngân hàng</span>
                            </>
                          )}
                        </button>
                      )}
                  </div>
                </div>

                {/* Day History Selector */}
                {dailyRevenueReports.length > 0 && (
                  <div className="mobile-h-tabs mt-2.5 gap-1.5">
                    {dailyRevenueReports.slice(0, 12).map((rep) => {
                      const active = activeDailyReport?.dayKey === rep.dayKey;
                      const isToday = rep.dayKey === currentStamp.dayKey;
                      return (
                        <button
                          key={rep.id}
                          type="button"
                          onClick={() => setSelectedRevDayKey(rep.dayKey)}
                          className={`inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                            active
                              ? 'bg-emerald-500/25 text-white ring-1 ring-emerald-400/45'
                              : 'bg-[#090f1d] text-slate-400 ring-1 ring-white/[0.06] hover:text-slate-200'
                          }`}
                        >
                          <Calendar className="h-3 w-3 shrink-0" />
                          <span>{isToday ? `Hôm nay (${rep.dateLabel})` : rep.dateLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Summary KPI Grid */}
                {activeDailyReport ? (
                  <div className="mt-3 space-y-2.5">
                    <div className="flex flex-wrap items-end justify-between gap-2 rounded-xl bg-[#090f1d] p-3 ring-1 ring-white/[0.07]">
                      <div>
                        <div className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                          Tổng doanh thu · {activeDailyReport.dateLabel} (Chu kỳ #{activeDailyReport.cycleIndex})
                        </div>
                        <div className="mt-0.5 text-xl font-black text-emerald-300 tabular-nums">
                          {formatUsdStandard(activeDailyReport.totalUsd)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold tabular-nums ${
                            activeDailyReport.deltaUsd >= 0
                              ? 'bg-emerald-500/18 text-emerald-200 ring-1 ring-emerald-400/30'
                              : 'bg-rose-500/18 text-rose-200 ring-1 ring-rose-400/30'
                          }`}
                        >
                          {activeDailyReport.deltaUsd >= 0 ? (
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowDownRight className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {activeDailyReport.deltaUsd >= 0 ? '+' : '-'}
                            {formatUsdStandard(Math.abs(activeDailyReport.deltaUsd))} (
                            {activeDailyReport.deltaPct >= 0 ? '+' : ''}
                            {activeDailyReport.deltaPct}%)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onBridgeToStory(
                              buildDailyRevenueStoryBridgePrompt(
                                activeDailyReport,
                                mc.name || 'Wavy',
                              ),
                              { autoSend: true },
                            )
                          }
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-sky-500/20 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-sky-400/35 hover:bg-sky-500/30 whitespace-nowrap"
                        >
                          <BookOpenCheck className="h-3.5 w-3.5" />
                          <span>Vào truyện</span>
                        </button>
                      </div>
                    </div>

                    {/* Platform Split */}
                    <div className="grid grid-cols-3 gap-1.5">
                      <div className="rounded-xl bg-[#090f1d] px-2.5 py-2 ring-1 ring-emerald-400/20">
                        <div className="text-[10px] font-semibold text-emerald-300">
                          Spotify DSP
                        </div>
                        <div className="mt-0.5 text-xs font-extrabold text-white tabular-nums">
                          {formatUsdStandard(activeDailyReport.spotifyTotalUsd)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#090f1d] px-2.5 py-2 ring-1 ring-rose-400/20">
                        <div className="text-[10px] font-semibold text-rose-300">
                          YouTube Ads/Music
                        </div>
                        <div className="mt-0.5 text-xs font-extrabold text-white tabular-nums">
                          {formatUsdStandard(activeDailyReport.youtubeTotalUsd)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#090f1d] px-2.5 py-2 ring-1 ring-indigo-400/20">
                        <div className="text-[10px] font-semibold text-indigo-300">
                          Apple & DSP khác
                        </div>
                        <div className="mt-0.5 text-xs font-extrabold text-white tabular-nums">
                          {formatUsdStandard(activeDailyReport.appleOtherTotalUsd)}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl bg-[#090f1d] p-4 text-center text-xs text-slate-400">
                    Bấm "Cập nhật số liệu" để tạo báo cáo doanh thu ngày hôm nay.
                  </div>
                )}
              </div>

              {/* Per-Release Daily Breakdown */}
              {activeDailyReport && (
                <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#101829] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-100">
                      Chi tiết từng bản phát hành ({activeDailyReport.releases.length})
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      So với ngày trước
                    </span>
                  </div>

                  {activeDailyReport.releases.length === 0 ? (
                    <div className="rounded-xl bg-[#090f1d] p-4 text-center text-xs text-slate-400">
                      Bạn chưa phát hành sản phẩm nào qua hệ thống Phân phối nhạc. Hãy chuyển sang tab "Phát hành mới" để lên sóng single, MV hoặc album/mixtape đầu tiên!
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {activeDailyReport.releases.map((item) => {
                        const hasTracks =
                          Array.isArray(item.trackBreakdown) &&
                          item.trackBreakdown.length > 0;
                        const tracksOpen = expandedRevReleaseId === item.releaseId;
                        return (
                          <div
                            key={item.releaseId}
                            className="rounded-xl bg-[#090f1d] p-2.5 ring-1 ring-white/[0.07]"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="truncate text-xs font-extrabold text-white">
                                    {item.title}
                                  </span>
                                  <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[9.5px] font-semibold text-indigo-200">
                                    {RELEASE_TYPE_LABELS[item.releaseType] || item.releaseType}
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    {item.distributorName}
                                  </span>
                                </div>
                                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10.5px] text-slate-400 tabular-nums">
                                  <span>
                                    +{formatCompactCountDot(item.dailyStreams)} stream/ngày
                                  </span>
                                  <span>·</span>
                                  <span>
                                    +{formatCompactCountDot(item.dailyViews)} view YT/ngày
                                  </span>
                                </div>
                              </div>
                              <div className="shrink-0 text-right tabular-nums">
                                <div className="text-xs font-black text-emerald-300">
                                  {formatUsdStandard(item.totalUsd)}
                                </div>
                                <div
                                  className={`text-[10px] font-bold ${
                                    item.deltaUsd >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                  }`}
                                >
                                  {item.deltaUsd >= 0 ? '+' : '-'}
                                  {formatUsdStandard(Math.abs(item.deltaUsd))} ({item.deltaPct >= 0 ? '+' : ''}
                                  {item.deltaPct}%)
                                </div>
                              </div>
                            </div>

                            {/* Platform mini row */}
                            <div className="mt-2 grid grid-cols-3 gap-1.5 text-[10px] tabular-nums">
                              <div className="rounded-lg bg-[#101829] px-2 py-1 text-emerald-200">
                                Spotify: {formatUsdStandard(item.spotifyUsd)}
                              </div>
                              <div className="rounded-lg bg-[#101829] px-2 py-1 text-rose-200">
                                YouTube: {formatUsdStandard(item.youtubeUsd)}
                              </div>
                              <div className="rounded-lg bg-[#101829] px-2 py-1 text-indigo-200">
                                DSP khác: {formatUsdStandard(item.appleOtherUsd)}
                              </div>
                            </div>

                            {/* Expandable Multi-Track Breakdown */}
                            {hasTracks && (
                              <div className="mt-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedRevReleaseId(tracksOpen ? '' : item.releaseId)
                                  }
                                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-sky-300 hover:text-sky-200"
                                >
                                  <ListMusic className="h-3 w-3" />
                                  <span>
                                    {tracksOpen
                                      ? 'Ẩn chi tiết từng track lẻ'
                                      : `Xem doanh thu ${item.trackBreakdown!.length} track lẻ`}
                                  </span>
                                  {tracksOpen ? (
                                    <ChevronUp className="h-3 w-3" />
                                  ) : (
                                    <ChevronDown className="h-3 w-3" />
                                  )}
                                </button>
                                {tracksOpen && (
                                  <div className="mt-1.5 space-y-1 border-t border-white/[0.06] pt-1.5">
                                    {item.trackBreakdown!.map((tr, tIdx) => (
                                      <div
                                        key={`${item.releaseId}_tr_${tIdx}`}
                                        className="flex items-center justify-between gap-2 rounded-lg bg-[#101829] px-2.5 py-1.5 text-[10.5px] tabular-nums"
                                      >
                                        <div className="min-w-0">
                                          <div className="truncate font-semibold text-slate-100">
                                            {tIdx + 1}. {tr.trackTitle}
                                          </div>
                                          <div className="text-[9.5px] text-slate-400">
                                            +{formatCompactCountDot(tr.streamsDelta)} stream · SP {formatUsdStandard(tr.spotifyUsd)} · YT {formatUsdStandard(tr.youtubeUsd)} · Khác {formatUsdStandard(tr.appleOtherUsd)}
                                          </div>
                                        </div>
                                        <div className="shrink-0 font-bold text-emerald-300">
                                          {formatUsdStandard(tr.totalUsd)}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Release Builder Form */}
          {distroTab === 'publish' && (
          <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#101829] p-3.5">
            {/* STUDIO .WAV FILE PICKER */}
            <div className="space-y-1.5 rounded-xl border border-sky-400/25 bg-[#0b1426] p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-200">
                  <FileAudio className="h-3.5 w-3.5 text-sky-400" />
                  <span>Chọn file .wav từ Phòng thu Studio (đính kèm full lyric)</span>
                </span>
                <span className="text-[10px] text-slate-400">
                  {studioWavFiles.length > 0
                    ? `${studioWavFiles.length} file .wav sẵn sàng`
                    : 'Thu âm ở mục Ngân hàng → Tài sản → Studio'}
                </span>
              </div>
              {studioWavFiles.length > 0 ? (
                <div className="space-y-1.5">
                  <select
                    value={selectedWavId}
                    onChange={(e) => handleSelectStudioWav(e.target.value)}
                    className="min-h-[36px] w-full rounded-lg bg-[#070d1b] px-2.5 text-xs text-slate-100 ring-1 ring-inset ring-sky-400/30 focus:outline-none focus:ring-sky-400/60"
                  >
                    <option value="">— Tự nhập thủ công hoặc chọn file .wav từ Studio —</option>
                    {studioWavFiles.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.fileName} — “{w.title}” ({w.audioQualityScore}/100 · {w.mixStatus === 'mixed' ? 'Mix ✓' : 'Thô'}/{w.masterStatus === 'mastered' ? 'Master ✓' : 'Chưa'}{w.releasedToDistro ? ' · Đã phát hành' : ''})
                      </option>
                    ))}
                  </select>
                  {selectedWav && (
                    <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg bg-emerald-500/12 px-2.5 py-1.5 text-[10.5px] text-emerald-100 ring-1 ring-inset ring-emerald-400/30">
                      <span>
                        Đã gán <strong>{selectedWav.fileName}</strong> · Chất lượng{' '}
                        <strong>{selectedWav.audioQualityScore}/100</strong> ·{' '}
                        {selectedWav.arrangementStatus === 'arranged' ? 'Phối khí ✓' : 'Nháp'} ·{' '}
                        {selectedWav.mixStatus === 'mixed' ? 'Mix ✓' : 'Chưa mix'} ·{' '}
                        {selectedWav.masterStatus === 'mastered' ? 'Master ✓' : 'Chưa master'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedWavId('')}
                        className="text-[10px] text-rose-200 underline"
                      >
                        Bỏ gán
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-[10.5px] text-slate-400">
                  Chưa có file .wav trong Phòng thu Studio. Bạn vẫn có thể nhập thủ công bên dưới hoặc sang Phòng thu Studio bấm <strong>Thu âm</strong> để xuất file .wav kèm lyric.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  Tên sản phẩm / Ca khúc
                </span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={110}
                  placeholder="VD: Sunset Blvd Midnight, Pacific Gold..."
                  className="min-h-[40px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-indigo-400/50"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  Định dạng phát hành
                </span>
                <select
                  value={releaseType}
                  onChange={(e) =>
                    setReleaseType(e.target.value as ShowbizMusicReleaseType)
                  }
                  className="min-h-[40px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-indigo-400/50"
                >
                  {(
                    Object.entries(RELEASE_TYPE_LABELS) as Array<
                      [ShowbizMusicReleaseType, string]
                    >
                  ).map(([val, lbl]) => (
                    <option key={val} value={val}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Distributor / Label & Genre */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-300">
                  Đơn vị phân phối / Hãng đĩa
                </span>
                <input
                  type="text"
                  value={distributor}
                  onChange={(e) => setDistributor(e.target.value)}
                  maxLength={60}
                  placeholder="DistroKid / AWAL / Independent..."
                  className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-indigo-400/50"
                />
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {DISTRIBUTOR_PRESETS.slice(0, 4).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDistributor(d)}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset ${
                        distributor === d
                          ? 'bg-indigo-500/25 text-indigo-100 ring-indigo-400/45'
                          : 'bg-white/[0.04] text-slate-400 ring-white/[0.07] hover:text-slate-200'
                      }`}
                    >
                      {d.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </label>

              <div className="space-y-1.5">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-300">
                    Thể loại âm nhạc (chọn nhanh hoặc tự nhập)
                  </span>
                  <input
                    type="text"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    maxLength={48}
                    placeholder="VD: Ballad, Rage, Trap, Cloudrap, Drill, Jersey Club..."
                    className="min-h-[38px] w-full rounded-xl bg-[#090f1d] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-indigo-400/50"
                  />
                </label>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {SHOWBIZ_MUSIC_GENRES.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGenre(g.label)}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset transition-colors ${
                        genre.toLowerCase() === g.label.toLowerCase()
                          ? 'bg-fuchsia-500/25 text-fuchsia-100 ring-fuchsia-400/45'
                          : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.1] hover:text-white'
                      }`}
                    >
                      {g.shortLabel}
                    </button>
                  ))}
                </div>
                {(() => {
                  const gp = resolveMusicGenreProfile(genre);
                  return (
                    <div className="rounded-lg bg-[#091020] px-2.5 py-1.5 text-[10px] leading-snug text-slate-300 ring-1 ring-inset ring-fuchsia-400/20">
                      <span className="font-bold text-fuchsia-200">
                        {gp.label} ({gp.bpmRange}):
                      </span>{' '}
                      {gp.vibeSummary}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Platform Target Toggles */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-300">
                Chọn nền tảng phân phối đồng thời:
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    {
                      id: 'spotify' as const,
                      label: 'Spotify (Streams & Charts)',
                      icon: Headphones,
                      accent: 'emerald',
                    },
                    {
                      id: 'youtube' as const,
                      label: 'ShowbizTube / YouTube',
                      icon: Play,
                      accent: 'rose',
                    },
                    {
                      id: 'billboard' as const,
                      label: 'Đồng bộ BXH Billboard / KV',
                      icon: TrendingUp,
                      accent: 'sky',
                    },
                    {
                      id: 'insta' as const,
                      label: 'Đăng bài PR lên MXH Insta',
                      icon: Megaphone,
                      accent: 'fuchsia',
                    },
                  ] as const
                ).map((pl) => {
                  const Icon = pl.icon;
                  const active = platforms[pl.id];
                  return (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => togglePlatform(pl.id)}
                      className={`flex min-h-[40px] items-center gap-2 rounded-xl px-2.5 text-left text-[11px] font-semibold ring-1 ring-inset transition-colors ${
                        active
                          ? 'bg-indigo-500/22 text-white ring-indigo-400/45'
                          : 'bg-[#090f1d] text-slate-400 ring-white/[0.08] hover:text-slate-200'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{pl.label}</span>
                      {active && (
                        <CheckCircle2 className="ml-auto h-3.5 w-3.5 shrink-0 text-emerald-300" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Concept chung */}
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-slate-300">
                {isEpMode
                  ? `Concept chung của ${RELEASE_TYPE_LABELS[releaseType]} (các track kế thừa nếu để trống)`
                  : 'Concept / Thông cáo báo chí ngắn'}
              </span>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={600}
                placeholder={
                  isEpMode
                    ? `Chủ đề xuyên suốt ${RELEASE_TYPE_LABELS[releaseType]}, câu chuyện âm nhạc, nhà sản xuất chính...`
                    : 'Bối cảnh thu âm, thông điệp, producer đồng hành...'
                }
                className="w-full rounded-xl bg-[#090f1d] p-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-indigo-400/50"
              />
            </label>

            {/* Featuring (ft.) & Real Cover Description */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-fuchsia-200">
                  Nghệ sĩ kết hợp · Featuring (ft.)
                </span>
                <input
                  type="text"
                  value={featuringArtist}
                  onChange={(e) => setFeaturingArtist(e.target.value)}
                  maxLength={80}
                  placeholder="VD: Jennie, Rosé, SZA, The Weeknd..."
                  className="min-h-[36px] w-full rounded-xl bg-[#090f1d] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-fuchsia-400/50"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-fuchsia-200">
                  Vai trò / Phần ft. (tùy chọn)
                </span>
                <input
                  type="text"
                  value={featuringRole}
                  onChange={(e) => setFeaturingRole(e.target.value)}
                  maxLength={140}
                  placeholder="VD: Verse 2 & Bridge, Hook đôi, Producer..."
                  className="min-h-[36px] w-full rounded-xl bg-[#090f1d] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-fuchsia-400/50"
                />
              </label>
            </div>

            <div className="space-y-2 rounded-xl border border-sky-400/20 bg-sky-500/[0.06] p-2.5">
              <div className="text-[11px] font-bold text-sky-200">
                Thông tin &amp; Chi tiết Ảnh bìa (để BXH, Truyện &amp; NPC mô tả chính xác)
              </div>
              <input
                type="text"
                value={coverDescription}
                onChange={(e) => setCoverDescription(e.target.value)}
                maxLength={420}
                placeholder="Mô tả tổng thể ảnh bìa (VD: Đứng dưới đèn neon đỏ trên sân thượng Seoul, áo khoác da...)"
                className="min-h-[36px] w-full rounded-xl bg-[#090f1d] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
              />
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                <input
                  type="text"
                  value={coverColors}
                  onChange={(e) => setCoverColors(e.target.value)}
                  maxLength={120}
                  placeholder="Bảng màu (VD: Đỏ neon, đen khói)"
                  className="min-h-[34px] rounded-xl bg-[#090f1d] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                />
                <input
                  type="text"
                  value={coverStyle}
                  onChange={(e) => setCoverStyle(e.target.value)}
                  maxLength={140}
                  placeholder="Phong cách (VD: Film 35mm, Y2K)"
                  className="min-h-[34px] rounded-xl bg-[#090f1d] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                />
                <input
                  type="text"
                  value={coverKeyDetails}
                  onChange={(e) => setCoverKeyDetails(e.target.value)}
                  maxLength={220}
                  placeholder="Chi tiết nổi bật (VD: Chữ ký vàng, kính râm)"
                  className="min-h-[34px] rounded-xl bg-[#090f1d] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-sky-400/50"
                />
              </div>
            </div>

            {/* Single / MV / Demo / Live: Form gọn cho 1 bài */}
            {!isEpMode ? (
              <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#0a1120] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-100">
                    <FileText className="h-3.5 w-3.5 text-indigo-300" />
                    <span>Lời bài hát đầy đủ (Full Lyrics — Nghe trọn bài)</span>
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Lưu trọn bài cho NPC, MXH &amp; Fan
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={lyrics}
                  onChange={(e) => setLyrics(e.target.value)}
                  maxLength={24000}
                  placeholder="Dán toàn bộ lời bài hát đầy đủ (Verse, Chorus, Bridge, Outro) — hệ thống tự động đưa nguyên vẹn vào cắt cảnh NPC & phản ứng MXH mà không cắt 4 bar..."
                  className="w-full rounded-xl bg-[#070c17] p-2.5 font-mono text-[11.5px] leading-relaxed text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-indigo-400/50"
                />
                <div className="flex flex-wrap gap-1.5">
                  {SHOWBIZ_LYRIC_BAR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setLyricBarPresetId(preset.id);
                        setLyricBarFocusText('');
                      }}
                      className={`min-h-[28px] rounded-lg px-2 text-[10.5px] font-semibold ring-1 ring-inset ${
                        lyricBarPresetId === preset.id
                          ? 'bg-indigo-500/28 text-indigo-100 ring-indigo-400/45'
                          : 'bg-white/[0.04] text-slate-300 ring-white/[0.08]'
                      }`}
                    >
                      {preset.shortLabel}
                    </button>
                  ))}
                </div>
                {fourBarBlocks.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {fourBarBlocks.slice(0, 6).map((blk) => (
                      <button
                        key={blk.index}
                        type="button"
                        onClick={() => {
                          setLyricBarPresetId(blk.presetId);
                          setLyricBarFocusText(blk.text);
                        }}
                        className={`rounded-lg px-2 py-1 text-[10px] font-semibold ring-1 ring-inset ${
                          activeFourBarText === blk.text
                            ? 'bg-emerald-500/24 text-emerald-100 ring-emerald-400/45'
                            : 'bg-white/[0.04] text-slate-400 ring-white/[0.07]'
                        }`}
                      >
                        {blk.label}
                      </button>
                    ))}
                  </div>
                )}
                {activeFourBarText && (
                  <pre className="whitespace-pre-wrap rounded-lg bg-indigo-500/10 p-2 font-sans text-[11px] leading-relaxed text-indigo-100 ring-1 ring-indigo-400/25">
                    {activeFourBarText}
                  </pre>
                )}
              </div>
            ) : (
              /* EP / Mini Album: Chế độ Tracklist đa bài với Lyric & 4-Bar riêng từng track */
              <div className="space-y-2.5 rounded-xl border border-indigo-400/25 bg-[#0a1120] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-100">
                      <ListMusic className="h-4 w-4 text-indigo-300" />
                      <span>
                        Tracklist {RELEASE_TYPE_LABELS[releaseType]} ({epTracks.length} bài)
                      </span>
                    </span>
                    <p className="mt-0.5 text-[10.5px] text-slate-400">
                      Bản {getMusicReleaseProjectLabel(releaseType)} sẽ xếp hạng riêng ở BXH Album / Mixtape; từng bài bên trong có chỉ số stream &amp; thứ hạng ca khúc độc lập (không bị gom cục).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddEpTrack}
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-indigo-500/25 px-2.5 text-[11px] font-bold text-indigo-100 ring-1 ring-inset ring-indigo-400/40 hover:bg-indigo-500/35 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm bài</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {epTracks.map((tr, idx) => {
                    const isExpanded = activeExpandedTrackId === tr.id;
                    const trBlocks = sliceLyricsIntoFourBarBlocks(tr.lyrics);
                    const trActiveFocus =
                      tr.lyricBarFocusText.trim() ||
                      resolveActiveFourBarFocus(tr.lyrics, tr.lyricBarPresetId);
                    const numLabel = String(idx + 1).padStart(2, '0');
                    const hasLyric = tr.lyrics.trim().length > 0;
                    return (
                      <div
                        key={tr.id}
                        className={`overflow-hidden rounded-xl border transition-colors ${
                          isExpanded
                            ? 'border-indigo-400/40 bg-[#0d1629]'
                            : 'border-white/[0.08] bg-[#080e1c]'
                        }`}
                      >
                        {/* Track Header Row */}
                        <div className="flex items-center gap-1.5 px-2.5 py-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTrackId(isExpanded ? '' : tr.id)
                            }
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                          >
                            <span className="flex h-6 w-7 shrink-0 items-center justify-center rounded-md bg-indigo-500/20 text-[10.5px] font-extrabold text-indigo-200 tabular-nums ring-1 ring-indigo-400/30">
                              #{numLabel}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-bold text-slate-100">
                                {tr.title.trim() || `Ca khúc #${numLabel} (chưa đặt tên)`}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                                {tr.featuredArtist.trim() && (
                                  <span className="text-fuchsia-300">
                                    feat. {tr.featuredArtist.trim()}
                                  </span>
                                )}
                                <span
                                  className={
                                    hasLyric
                                      ? 'text-emerald-300'
                                      : 'text-slate-500'
                                  }
                                >
                                  {hasLyric
                                    ? `Đã có lyric (${tr.lyrics.trim().split(/\r?\n/).filter(Boolean).length} dòng)`
                                    : 'Chưa có lyric'}
                                </span>
                                {tr.description.trim() && (
                                  <span className="text-sky-300">
                                    · Concept riêng
                                  </span>
                                )}
                              </div>
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                            ) : (
                              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                            )}
                          </button>

                          <div className="flex shrink-0 items-center gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveEpTrack(idx, -1)}
                              title="Đưa lên trên"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.07] hover:text-white disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === epTracks.length - 1}
                              onClick={() => handleMoveEpTrack(idx, 1)}
                              title="Đưa xuống dưới"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.07] hover:text-white disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={epTracks.length <= 1}
                              onClick={() => handleRemoveEpTrack(tr.id)}
                              title="Xóa bài này"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-rose-300/80 hover:bg-rose-500/15 hover:text-rose-200 disabled:opacity-30"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Expanded Per-Track Editor */}
                        {isExpanded && (
                          <div className="space-y-2 border-t border-white/[0.06] px-2.5 py-2.5">
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <input
                                type="text"
                                value={tr.title}
                                onChange={(e) =>
                                  handleUpdateEpTrack(tr.id, {
                                    title: e.target.value,
                                  })
                                }
                                maxLength={96}
                                placeholder={`Tên Track #${numLabel}...`}
                                className="min-h-[36px] w-full rounded-lg bg-[#070c17] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-indigo-400/50"
                              />
                              <input
                                type="text"
                                value={tr.featuredArtist}
                                onChange={(e) =>
                                  handleUpdateEpTrack(tr.id, {
                                    featuredArtist: e.target.value,
                                  })
                                }
                                maxLength={64}
                                placeholder="Feat. nghệ sĩ (tuỳ chọn)..."
                                className="min-h-[36px] w-full rounded-lg bg-[#070c17] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:outline-none focus:ring-indigo-400/50"
                              />
                            </div>

                            <input
                              type="text"
                              value={tr.description}
                              onChange={(e) =>
                                handleUpdateEpTrack(tr.id, {
                                  description: e.target.value,
                                })
                              }
                              maxLength={280}
                              placeholder="Mô tả / Concept riêng cho track (để trống sẽ dùng chung concept EP)..."
                              className="min-h-[34px] w-full rounded-lg bg-[#070c17] px-2.5 text-[11.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-indigo-400/50"
                            />

                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-300">
                                <span className="inline-flex items-center gap-1">
                                  <FileText className="h-3 w-3 text-indigo-300" />
                                  <span>Lyric &amp; 4 Bar · Track #{numLabel}</span>
                                </span>
                                <span className="text-[10px] text-slate-500">
                                  NPC &amp; fan trích dẫn đúng từng bài
                                </span>
                              </div>
                              <textarea
                                rows={4}
                                value={tr.lyrics}
                                onChange={(e) =>
                                  handleUpdateEpTrack(tr.id, {
                                    lyrics: e.target.value,
                                  })
                                }
                                maxLength={5000}
                                placeholder={`Dán Full Lyrics cho Track #${numLabel}...`}
                                className="w-full rounded-lg bg-[#070c17] p-2 font-mono text-[11px] leading-relaxed text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-indigo-400/50"
                              />

                              {/* Per-track 4-Bar Preset buttons */}
                              <div className="flex flex-wrap gap-1">
                                {SHOWBIZ_LYRIC_BAR_PRESETS.map((preset) => (
                                  <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() =>
                                      handleUpdateEpTrack(tr.id, {
                                        lyricBarPresetId: preset.id,
                                        lyricBarFocusText: '',
                                      })
                                    }
                                    className={`min-h-[26px] rounded-md px-2 text-[10px] font-semibold ring-1 ring-inset ${
                                      tr.lyricBarPresetId === preset.id
                                        ? 'bg-indigo-500/28 text-indigo-100 ring-indigo-400/45'
                                        : 'bg-white/[0.04] text-slate-300 ring-white/[0.08]'
                                    }`}
                                  >
                                    {preset.shortLabel}
                                  </button>
                                ))}
                              </div>

                              {trBlocks.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {trBlocks.slice(0, 6).map((blk) => (
                                    <button
                                      key={blk.index}
                                      type="button"
                                      onClick={() =>
                                        handleUpdateEpTrack(tr.id, {
                                          lyricBarPresetId: blk.presetId,
                                          lyricBarFocusText: blk.text,
                                        })
                                      }
                                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                                        trActiveFocus === blk.text
                                          ? 'bg-emerald-500/24 text-emerald-100 ring-emerald-400/45'
                                          : 'bg-white/[0.04] text-slate-400 ring-white/[0.07]'
                                      }`}
                                    >
                                      {blk.label}
                                    </button>
                                  ))}
                                </div>
                              )}

                              {trActiveFocus && (
                                <pre className="whitespace-pre-wrap rounded-lg bg-indigo-500/10 p-2 font-sans text-[10.5px] leading-relaxed text-indigo-100 ring-1 ring-indigo-400/25">
                                  {trActiveFocus}
                                </pre>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Cover Art */}
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0a1120] p-2.5">
              <div className="relative h-14 w-14 aspect-square shrink-0 overflow-hidden rounded-xl bg-slate-900 ring-1 ring-white/15">
                {coverAvatarData ? (
                  <>
                    <img
                      src={coverAvatarData}
                      alt="Cover"
                      onError={() => {
                        setCoverAvatarData(undefined);
                        setCoverThumbData(undefined);
                      }}
                      className="h-full w-full object-cover object-[50%_18%]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setCoverAvatarData(undefined);
                        setCoverThumbData(undefined);
                      }}
                      className="absolute top-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/80 text-rose-200"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-sky-950 text-sky-300">
                    <Disc3 className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => coverInputRef.current?.click()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-white/[0.07] px-2.5 text-[11px] font-semibold text-slate-100 ring-1 ring-white/[0.1] hover:bg-white/[0.12]"
                >
                  {uploadingCover ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5 text-sky-300" />
                  )}
                  <span>Chọn ảnh bìa</span>
                </button>
                <button
                  type="button"
                  disabled={generatingCover}
                  onClick={() => void handleGenCover()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-fuchsia-500/20 px-2.5 text-[11px] font-semibold text-fuchsia-100 ring-1 ring-fuchsia-400/35 hover:bg-fuchsia-500/30"
                >
                  {generatingCover ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>{canGenImages ? 'AI tạo bìa' : 'AI viết prompt bìa'}</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleDistributeNow()}
              disabled={distributing || !title.trim()}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-emerald-600 px-4 text-xs font-extrabold text-white shadow-lg transition-all hover:brightness-110 disabled:opacity-45"
            >
              {distributing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Rocket className="h-4 w-4" />
              )}
              <span>
                {distributing
                  ? 'Đang phân phối đa nền tảng & đồng bộ dữ liệu...'
                  : 'Phân phối ngay lên tất cả nền tảng đã chọn'}
              </span>
            </button>
          </div>
          )}

          {/* Distribution History */}
          {(distroTab === 'history' || (distroTab === 'publish' && history.length > 0)) && (
            <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#101829] p-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <Radio className="h-3.5 w-3.5 text-indigo-300" />
                  <span>Lịch sử phân phối ({history.length})</span>
                </span>
                <span className="text-[11px] font-semibold text-emerald-300 tabular-nums">
                  {formatUsdStandard(totalRoyalties)}
                </span>
              </div>
              {history.length === 0 ? (
                <div className="rounded-xl bg-[#090f1d] p-4 text-center text-xs text-slate-400">
                  Chưa có bản ghi phát hành nào.
                </div>
              ) : (
              <div className="space-y-1.5">
                {history.slice(0, 10).map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#090f1d] px-3 py-2 ring-1 ring-white/[0.06]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-bold text-white">
                          {rec.title}
                        </span>
                        {rec.trackCount && rec.trackCount > 1 && (
                          <span className="shrink-0 rounded bg-indigo-500/25 px-1.5 py-0.5 text-[9.5px] font-bold text-indigo-200 ring-1 ring-indigo-400/35">
                            EP · {rec.trackCount} bài
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10px] text-slate-400">
                        <span>{rec.distributorName}</span>
                        <span>·</span>
                        <span>{rec.platforms.join(', ')}</span>
                        <span>·</span>
                        <span className="text-emerald-300 tabular-nums">
                          +{formatUsdStandard(rec.estimatedRoyaltyUsd)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBridgeDistRecord(rec)}
                      className="shrink-0 rounded-lg bg-sky-500/18 px-2.5 py-1.5 text-[10.5px] font-semibold text-sky-100 ring-1 ring-sky-400/35 hover:bg-sky-500/28 whitespace-nowrap"
                    >
                      Vào truyện
                    </button>
                  </div>
                ))}
              </div>
              )}
            </div>
          )}
        </div>
      );
    },
  );
ShowbizDistributorApp.displayName = 'ShowbizDistributorApp';

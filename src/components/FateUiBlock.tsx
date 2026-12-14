import React, { memo, useMemo } from 'react';
import {
  Award,
  Bell,
  CalendarDays,
  FileSignature,
  FileText,
  Flame,
  Heart,
  Mail,
  MessageCircle,
  MessageSquare,
  Newspaper,
  Phone,
  Receipt,
  Stethoscope,
  Users,
} from 'lucide-react';

interface ParsedFateModule {
  type: string;
  meta: Record<string, string>;
  rows: Array<{ kind: string; cols: string[] }>;
  plainLines: string[];
}

function parseFateUiModules(rawContent: string): ParsedFateModule[] {
  const cleaned = String(rawContent || '').replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  const modules: ParsedFateModule[] = [];
  const blockRe = /:::([a-zA-Z0-9_-]+)\s*\n([\s\S]*?)(?:\n:::|$)/g;
  let m: RegExpExecArray | null;
  let matchedAny = false;

  while ((m = blockRe.exec(cleaned)) !== null) {
    matchedAny = true;
    const type = (m[1] || 'card').trim().toLowerCase();
    const body = (m[2] || '').trim();
    modules.push(parseSingleModuleBody(type, body));
  }

  if (!matchedAny) {
    // Fallback if AI omitted :::type wrapper
    modules.push(parseSingleModuleBody('notification', cleaned));
  }

  return modules;
}

function parseSingleModuleBody(type: string, body: string): ParsedFateModule {
  const meta: Record<string, string> = {};
  const rows: Array<{ kind: string; cols: string[] }> = [];
  const plainLines: string[] = [];

  for (const rawLine of body.split('\n')) {
    const line = rawLine.trim();
    if (!line || line === ':::') continue;

    // [Key|Value] metadata line
    if (line.startsWith('[') && line.endsWith(']')) {
      const inner = line.slice(1, -1);
      const sep = inner.indexOf('|');
      if (sep > 0) {
        const key = inner.slice(0, sep).trim();
        const val = inner.slice(sep + 1).trim();
        if (key) meta[key] = val;
        continue;
      }
      const colonSep = inner.indexOf(':');
      if (colonSep > 0) {
        const key = inner.slice(0, colonSep).trim();
        const val = inner.slice(colonSep + 1).trim();
        if (key) meta[key] = val;
        continue;
      }
    }

    // {RowType|Col1|Col2|...} structured item line
    if (line.startsWith('{') && line.endsWith('}')) {
      const inner = line.slice(1, -1);
      const parts = inner.split('|').map((p) => p.trim());
      if (parts.length > 0) {
        rows.push({
          kind: (parts[0] || '').toLowerCase(),
          cols: parts.slice(1),
        });
        continue;
      }
    }

    plainLines.push(line);
  }

  return { type, meta, rows, plainLines };
}

function pickMeta(meta: Record<string, string>, keys: string[]): string {
  const lowerMap = new Map<string, string>();
  for (const [k, v] of Object.entries(meta)) {
    lowerMap.set(k.toLowerCase(), v);
  }
  for (const k of keys) {
    const found = lowerMap.get(k.toLowerCase());
    if (found) return found;
  }
  return '';
}

function getModuleHeaderInfo(type: string): {
  label: string;
  accent: string;
  borderAccent: string;
  Icon: typeof MessageSquare;
} {
  switch (type) {
    case 'wechat':
      return {
        label: 'WeChat · Tin nhắn',
        accent: 'text-emerald-300',
        borderAccent: 'border-l-4 border-l-emerald-400',
        Icon: MessageCircle,
      };
    case 'qq':
      return {
        label: 'QQ · Trò chuyện',
        accent: 'text-sky-300',
        borderAccent: 'border-l-4 border-l-sky-400',
        Icon: MessageSquare,
      };
    case 'sms':
      return {
        label: 'Tin nhắn SMS',
        accent: 'text-cyan-300',
        borderAccent: 'border-l-4 border-l-cyan-400',
        Icon: MessageSquare,
      };
    case 'call':
      return {
        label: 'Cuộc gọi điện thoại',
        accent: 'text-emerald-300',
        borderAccent: 'border-l-4 border-l-emerald-400',
        Icon: Phone,
      };
    case 'email':
      return {
        label: 'Hộp thư điện tử',
        accent: 'text-indigo-300',
        borderAccent: 'border-l-4 border-l-indigo-400',
        Icon: Mail,
      };
    case 'notification':
      return {
        label: 'Thông báo hệ thống',
        accent: 'text-amber-300',
        borderAccent: 'border-l-4 border-l-amber-400',
        Icon: Bell,
      };
    case 'moments':
      return {
        label: 'WeChat Moments',
        accent: 'text-emerald-300',
        borderAccent: 'border-l-4 border-l-emerald-400',
        Icon: Heart,
      };
    case 'qzone':
      return {
        label: 'QQ Zone',
        accent: 'text-sky-300',
        borderAccent: 'border-l-4 border-l-sky-400',
        Icon: Heart,
      };
    case 'weibo':
      return {
        label: 'Weibo · Mạng xã hội',
        accent: 'text-orange-300',
        borderAccent: 'border-l-4 border-l-orange-400',
        Icon: Flame,
      };
    case 'trending':
      return {
        label: 'Bảng Hot Search',
        accent: 'text-rose-300',
        borderAccent: 'border-l-4 border-l-rose-400',
        Icon: Flame,
      };
    case 'forum':
      return {
        label: 'Diễn đàn / Thảo luận',
        accent: 'text-violet-300',
        borderAccent: 'border-l-4 border-l-violet-400',
        Icon: Users,
      };
    case 'newspaper':
      return {
        label: 'Báo chí',
        accent: 'text-stone-200',
        borderAccent: 'border-l-4 border-l-stone-300',
        Icon: Newspaper,
      };
    case 'news':
      return {
        label: 'Bản tin',
        accent: 'text-sky-300',
        borderAccent: 'border-l-4 border-l-sky-400',
        Icon: Newspaper,
      };
    case 'breaking':
      return {
        label: 'TIN KHẨN · BREAKING',
        accent: 'text-rose-300',
        borderAccent: 'border-l-4 border-l-rose-400',
        Icon: Newspaper,
      };
    case 'schedule':
      return {
        label: 'Thời khóa biểu',
        accent: 'text-sky-300',
        borderAccent: 'border-l-4 border-l-sky-400',
        Icon: CalendarDays,
      };
    case 'grade':
      return {
        label: 'Bảng điểm học tập',
        accent: 'text-emerald-300',
        borderAccent: 'border-l-4 border-l-emerald-400',
        Icon: Award,
      };
    case 'medical':
      return {
        label: 'Phiếu khám y tế',
        accent: 'text-teal-300',
        borderAccent: 'border-l-4 border-l-teal-400',
        Icon: Stethoscope,
      };
    case 'order':
      return {
        label: 'Đơn hàng / Hóa đơn',
        accent: 'text-amber-300',
        borderAccent: 'border-l-4 border-l-amber-400',
        Icon: Receipt,
      };
    case 'meeting':
      return {
        label: 'Biên bản / Lịch họp',
        accent: 'text-indigo-300',
        borderAccent: 'border-l-4 border-l-indigo-400',
        Icon: Users,
      };
    case 'zhagao':
      return {
        label: 'Trợ lý Bánh Rán (炸糕)',
        accent: 'text-amber-300',
        borderAccent: 'border-l-4 border-l-amber-400',
        Icon: MessageCircle,
      };
    case 'tangyuan':
    case 'thangyuan':
      return {
        label: 'Trợ lý Thang Viên (汤圆)',
        accent: 'text-violet-300',
        borderAccent: 'border-l-4 border-l-violet-400',
        Icon: MessageCircle,
      };
    case 'bank':
      return {
        label: 'Biến động Số dư Ngân hàng',
        accent: 'text-emerald-300',
        borderAccent: 'border-l-4 border-l-emerald-400',
        Icon: Receipt,
      };
    case 'dashboard':
      return {
        label: 'Hậu đài Tác giả · Số liệu',
        accent: 'text-teal-300',
        borderAccent: 'border-l-4 border-l-teal-400',
        Icon: Award,
      };
    case 'contract':
      return {
        label: 'Hợp đồng / Cam kết',
        accent: 'text-amber-200',
        borderAccent: 'border-l-4 border-l-amber-400',
        Icon: FileSignature,
      };
    case 'document':
      return {
        label: 'Văn bản chính thức',
        accent: 'text-slate-200',
        borderAccent: 'border-l-4 border-l-cyan-400',
        Icon: FileText,
      };
    default:
      return {
        label: type.toUpperCase(),
        accent: 'text-cyan-300',
        borderAccent: 'border-l-4 border-l-cyan-400',
        Icon: FileText,
      };
  }
}

function renderInlineFormattedText(text: string): React.ReactNode {
  const tokenRe = /(\*\*[^*\n]+\*\*|\*(?!\s)[^*\n]+?(?<!\s)\*)/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = tokenRe.exec(text)) !== null) {
    if (m.index > lastIdx) {
      parts.push(text.slice(lastIdx, m.index));
    }
    const tok = m[0];
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      parts.push(
        <strong key={`fb-${k++}`} className="font-semibold text-white">
          {tok.slice(2, -2)}
        </strong>,
      );
    } else if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
      parts.push(
        <em key={`fi-${k++}`} className="italic text-sky-200/90">
          {tok.slice(1, -1)}
        </em>,
      );
    } else {
      parts.push(tok);
    }
    lastIdx = tokenRe.lastIndex;
  }
  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }
  return parts.length > 0 ? parts : text;
}

function isMarkdownTableRow(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.includes('|') && /^\|?[^|]+\|/.test(trimmed);
}

function isMarkdownTableSeparator(line: string): boolean {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  if (!trimmed) return false;
  return trimmed
    .split('|')
    .every((cell) => /^:?-{2,}:?$/.test(cell.trim()));
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

function PlainLinesContent({
  lines,
  compact = false,
}: {
  lines: string[];
  compact?: boolean;
}) {
  if (!lines.length) return null;
  const segments: Array<
    | { kind: 'line'; text: string }
    | { kind: 'table'; headers: string[]; rows: string[][] }
  > = [];

  let i = 0;
  while (i < lines.length) {
    if (
      i + 1 < lines.length &&
      isMarkdownTableRow(lines[i]) &&
      isMarkdownTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableCells(lines[i]);
      const tableRows: string[][] = [];
      i += 2;
      while (i < lines.length && isMarkdownTableRow(lines[i])) {
        if (!isMarkdownTableSeparator(lines[i])) {
          tableRows.push(parseTableCells(lines[i]));
        }
        i += 1;
      }
      segments.push({ kind: 'table', headers, rows: tableRows });
      continue;
    }
    segments.push({ kind: 'line', text: lines[i] });
    i += 1;
  }

  return (
    <div className={compact ? 'space-y-1.5 text-xs' : 'space-y-1.5 text-xs leading-relaxed text-slate-200'}>
      {segments.map((seg, idx) => {
        if (seg.kind === 'table') {
          return (
            <div
              key={`tbl-${idx}`}
              className="my-1.5 overflow-x-auto rounded-lg border border-white/[0.08] bg-white/[0.02]"
            >
              <table className="w-full border-collapse text-left text-[11.5px]">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.04] text-teal-200">
                    {seg.headers.map((h, hi) => (
                      <th key={hi} className="px-2.5 py-1.5 font-semibold">
                        {renderInlineFormattedText(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {seg.rows.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-2.5 py-1.5 text-slate-200 tabular-nums">
                          {renderInlineFormattedText(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return (
          <p key={`pl-${idx}`} className="leading-relaxed text-slate-200 whitespace-pre-wrap">
            {renderInlineFormattedText(seg.text)}
          </p>
        );
      })}
    </div>
  );
}

function ChatModuleBody({ mod }: { mod: ParsedFateModule }) {
  const isWechat = mod.type === 'wechat';
  return (
    <div className="space-y-2">
      {mod.rows.map((row, idx) => {
        const k = row.kind;
        if (k === 'time' || k === 'sys' || k === 'system' || k === 'thời gian' || k === 'hệ thống') {
          return (
            <div
              key={idx}
              className="py-0.5 text-center text-[11px] text-slate-400"
            >
              {row.cols.join(' · ')}
            </div>
          );
        }
        if (k === 'transfer' || k === 'redpacket' || k === 'chuyển khoản' || k === 'lì xì') {
          const isSelf = /^(me|tôi|bản thân|self)$/i.test(row.cols[0] || '');
          const amount = row.cols.length >= 2 ? row.cols[1] : row.cols[0] || '';
          const note = row.cols.length >= 3 ? row.cols.slice(2).join(' · ') : '';
          return (
            <div
              key={idx}
              className={`flex ${isSelf ? 'justify-end' : 'justify-start'}`}
            >
              <div className="max-w-[82%] rounded-xl bg-amber-500/18 px-3 py-2 ring-1 ring-inset ring-amber-400/40">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                  {k === 'redpacket' || k === 'lì xì' ? 'Lì xì' : 'Chuyển khoản'}
                </div>
                <div className="mt-0.5 text-sm font-bold text-amber-100 tabular-nums">
                  {amount}
                </div>
                {note && <div className="mt-0.5 text-[11px] text-amber-200/80">{note}</div>}
              </div>
            </div>
          );
        }

        const isSelf =
          k === 'me' ||
          k === 'self' ||
          k === 'tôi' ||
          k === 'mc' ||
          k === 'sent' ||
          k === 'right';
        const hasSenderCol = !isSelf && row.cols.length >= 2 && (k === 'msg' || k === 'other' || k === 'recv' || k === 'left');
        const sender = hasSenderCol
          ? row.cols[0]
          : !isSelf && k !== 'msg' && k !== 'other' && k !== 'recv' && k !== 'left'
            ? k === 'cao' || k === 'zhagao'
              ? 'Bánh Rán (炸糕)'
              : k === 'thang' || k === 'tangyuan'
                ? 'Thang Viên (汤圆)'
                : row.kind
            : '';
        const text = hasSenderCol ? row.cols.slice(1).join(' | ') : row.cols.join(' | ');

        return (
          <div
            key={idx}
            className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
          >
            {sender && (
              <span className="mb-0.5 px-1 text-[10px] font-medium text-slate-400">
                {sender}
              </span>
            )}
            <div
              className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                isSelf
                  ? isWechat
                    ? 'rounded-tr-sm bg-emerald-500/22 text-emerald-50 ring-1 ring-inset ring-emerald-400/35'
                    : 'rounded-tr-sm bg-sky-500/22 text-sky-50 ring-1 ring-inset ring-sky-400/35'
                  : 'rounded-tl-sm bg-white/[0.06] text-slate-100 ring-1 ring-inset ring-white/[0.08]'
              }`}
            >
              {renderInlineFormattedText(text)}
            </div>
          </div>
        );
      })}
      <PlainLinesContent lines={mod.plainLines} compact />
    </div>
  );
}

function TrendingOrTableBody({ mod }: { mod: ParsedFateModule }) {
  const isTrending = mod.type === 'trending';
  return (
    <div className="divide-y divide-white/[0.06]">
      {mod.rows.map((row, idx) => {
        if (isTrending) {
          const rank = row.cols[0] || String(idx + 1);
          const topic = row.cols[1] || row.cols[0] || row.kind;
          const heat = row.cols[2] || '';
          const tag = row.cols[3] || '';
          return (
            <div
              key={idx}
              className="flex items-center justify-between gap-2 py-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`w-5 shrink-0 text-center font-bold tabular-nums ${
                    idx < 3 ? 'text-rose-400' : 'text-slate-400'
                  }`}
                >
                  {rank}
                </span>
                <span className="truncate font-medium text-slate-100">
                  {topic}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2 text-[11px] tabular-nums">
                {heat && <span className="text-slate-400">{heat}</span>}
                {tag && (
                  <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">
                    {tag}
                  </span>
                )}
              </div>
            </div>
          );
        }

        const label = row.cols[0] || row.kind;
        const rest = row.cols.slice(1);
        return (
          <div
            key={idx}
            className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-xs"
          >
            <div className="font-medium text-slate-100">{label}</div>
            <div className="flex flex-wrap items-center gap-2 text-slate-300 tabular-nums">
              {rest.map((c, ci) => (
                <span
                  key={ci}
                  className={ci === rest.length - 1 ? 'font-semibold text-sky-200' : 'text-slate-400'}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        );
      })}
      {mod.plainLines.length > 0 && (
        <div className={mod.rows.length > 0 ? 'pt-2' : ''}>
          <PlainLinesContent lines={mod.plainLines} compact />
        </div>
      )}
    </div>
  );
}

function SocialModuleBody({ mod }: { mod: ParsedFateModule }) {
  const comments: Array<{ author: string; text: string }> = [];
  const likes: string[] = [];
  const bodyLines: string[] = [...mod.plainLines];

  for (const row of mod.rows) {
    if (row.kind === 'like' || row.kind === 'likes' || row.kind === 'thích') {
      likes.push(row.cols.join(', '));
    } else if (
      row.kind === 'comment' ||
      row.kind === 'reply' ||
      row.kind === 'floor' ||
      row.kind === 'bình luận' ||
      row.kind === 'tầng' ||
      row.kind === 'lầu'
    ) {
      comments.push({
        author: row.cols[0] || 'Ẩn danh',
        text: row.cols.slice(1).join(' · ') || row.cols[0] || '',
      });
    } else {
      bodyLines.push([row.kind, ...row.cols].filter(Boolean).join(' · '));
    }
  }

  return (
    <div className="space-y-2.5 text-xs">
      {bodyLines.length > 0 && (
        <div className="space-y-1.5 leading-relaxed text-slate-100 whitespace-pre-wrap">
          {bodyLines.map((ln, idx) => (
            <p key={idx}>{ln}</p>
          ))}
        </div>
      )}

      {likes.length > 0 && (
        <div className="flex items-center gap-1.5 border-t border-white/[0.06] pt-2 text-[11px] text-rose-300/90">
          <Heart className="h-3 w-3 shrink-0" />
          <span>{likes.join(', ')}</span>
        </div>
      )}

      {comments.length > 0 && (
        <div className="space-y-1.5 rounded-lg bg-white/[0.025] p-2.5 ring-1 ring-inset ring-white/[0.06]">
          {comments.map((c, idx) => (
            <div key={idx} className="text-[11px] leading-relaxed">
              <span className="font-semibold text-sky-200">{c.author}: </span>
              <span className="text-slate-300">{c.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function GenericCardBody({ mod }: { mod: ParsedFateModule }) {
  return (
    <div className="space-y-2 text-xs">
      <PlainLinesContent lines={mod.plainLines} />
      {mod.rows.length > 0 && (
        <div className="divide-y divide-white/[0.06] border-t border-white/[0.06] pt-1">
          {mod.rows.map((row, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-baseline justify-between gap-2 py-1.5"
            >
              <span className="font-medium text-slate-300">
                {row.cols[0] || row.kind}
              </span>
              <span className="text-slate-200 tabular-nums">
                {row.cols.slice(1).join(' · ')}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export const FateUiBlock = memo(function FateUiBlock({
  content,
  unclosed,
}: {
  content: string;
  unclosed?: boolean;
}) {
  const modules = useMemo(() => parseFateUiModules(content), [content]);

  if (modules.length === 0) {
    if (!unclosed) return null;
    return (
      <div className="my-2 rounded-xl bg-[#0e1526]/85 px-3.5 py-2.5 text-xs text-slate-400 ring-1 ring-inset ring-sky-400/20">
        Đang tải thẻ giao diện...
      </div>
    );
  }

  return (
    <div className="my-3 space-y-2.5">
      {modules.map((mod, idx) => {
        const { label, accent, borderAccent, Icon } = getModuleHeaderInfo(mod.type);
        const title = pickMeta(mod.meta, [
          'Tiêu đề',
          'Title',
          'Tên',
          'Name',
          'Người gửi',
          'Sender',
          'Tác giả',
          'Author',
          'Nhóm',
          'Group',
          'Tờ báo',
          'Đơn vị',
        ]);
        const subtitle = pickMeta(mod.meta, [
          'Thời gian',
          'Time',
          'Ngày',
          'Date',
          'Địa điểm',
          'Location',
          'Trạng thái',
          'Status',
          'Phụ đề',
          'Subtitle',
        ]);

        const extraMetaEntries = Object.entries(mod.meta).filter(
          ([, v]) => v && v !== title && v !== subtitle,
        );

        const isChat =
          mod.type === 'wechat' ||
          mod.type === 'qq' ||
          mod.type === 'sms' ||
          mod.type === 'zhagao' ||
          mod.type === 'tangyuan' ||
          mod.type === 'thangyuan';
        const isSocial =
          mod.type === 'moments' ||
          mod.type === 'qzone' ||
          mod.type === 'weibo' ||
          mod.type === 'forum';
        const isTable =
          mod.type === 'trending' ||
          mod.type === 'schedule' ||
          mod.type === 'grade' ||
          mod.type === 'order' ||
          mod.type === 'dashboard';
        const isBreaking = mod.type === 'breaking';

        return (
          <div
            key={`${mod.type}-${idx}`}
            className={`overflow-hidden rounded-xl bg-[#0c1324]/92 ring-1 ring-inset ${borderAccent} ${
              isBreaking ? 'ring-rose-400/45' : 'ring-white/[0.11]'
            }`}
          >
            {/* Module Header */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-3.5 py-2 ${
                isBreaking ? 'bg-rose-500/15' : 'bg-white/[0.025]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <Icon className={`h-3.5 w-3.5 shrink-0 ${accent}`} />
                <span className={`text-[11px] font-semibold uppercase tracking-wider ${accent}`}>
                  {label}
                </span>
                {title && (
                  <>
                    <span className="text-slate-600">·</span>
                    <span className="truncate text-xs font-semibold text-white">
                      {title}
                    </span>
                  </>
                )}
              </div>
              {subtitle && (
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {subtitle}
                </span>
              )}
            </div>

            {/* Extra Key-Value Meta Strip */}
            {extraMetaEntries.length > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 border-b border-white/[0.06] bg-white/[0.01] px-3.5 py-1.5 text-[11px] text-slate-300">
                {extraMetaEntries.map(([k, v]) => (
                  <span key={k}>
                    <span className="text-slate-400">{k}: </span>
                    <span className="font-medium text-slate-100">{v}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Module Body */}
            <div className="px-3.5 py-3">
              {isChat ? (
                <ChatModuleBody mod={mod} />
              ) : isSocial ? (
                <SocialModuleBody mod={mod} />
              ) : isTable ? (
                <TrendingOrTableBody mod={mod} />
              ) : (
                <GenericCardBody mod={mod} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
});

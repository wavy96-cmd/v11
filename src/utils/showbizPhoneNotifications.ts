import type {
  ArkState,
  ShowbizPhoneComment,
  ShowbizPhoneContact,
  ShowbizPhoneMessage,
  ShowbizPhoneNotificationItem,
  ShowbizPhoneState,
  Turn,
} from '../types/ark';
import { normalizeCharacterKey } from './characterUtils';
import { SHOWBIZ_NPC_DIRECTORY } from './showbizNpcDirectory';
import { getShowbizMcProfile } from './showbizPhone';
import { getStoryClockStamp } from './storyClock';

// Explicit incoming DM verbs/nouns (must appear in the SAME sentence/clause as the sender NPC)
const EXPLICIT_DM_SEND_AFTER_NPC_RE =
  /(?:vừa|mới|đã|liền|lập\s*tức|nhanh\s*chóng|chợt|bất\s*ngờ)?\s*(?:nhắn\s*tin|gửi\s*tin\s*nhắn|gửi\s*dm|nhắn\s*dm|nhắn\s*riêng|inbox\s*(?:cho|tới|sang|vào)?|nhắn\s*(?:cho|tới|sang|vào\s*máy)|texted|sent\s+a\s+(?:text|dm|message))/i;

const EXPLICIT_DM_FROM_NPC_RE =
  /(?:tin\s*nhắn\s*(?:mới|đến|riêng|trực\s*tiếp)?|dm\s*(?:mới|đến)?|thông\s*báo\s*tin\s*nhắn|new\s+(?:message|text|dm))\s*(?:từ|của|from)\s+/i;

const NEGATIVE_OR_MC_SENDING_RE =
  /(?:không\s*(?:hề\s*)?(?:nhắn|gửi|inbox|trả\s*lời|bình\s*luận|comment)|chưa\s*(?:nhắn|gửi|inbox|bình\s*luận|comment)|định\s*(?:nhắn|gửi|inbox)|muốn\s*(?:nhắn|gửi|inbox)|sẽ\s*(?:nhắn|gửi|inbox)|nếu\s*(?:nhắn|gửi)|đừng\s*(?:nhắn|gửi)|quên\s*(?:nhắn|gửi)|(?:tôi|mình|main)\s+(?:nhắn\s*tin|gửi\s*tin\s*nhắn|gửi\s*dm|nhắn\s*riêng|nhắn\s*cho|inbox))/i;

const EXPLICIT_COMMENT_AFTER_NPC_RE =
  /(?:vừa|mới|đã|liền)?\s*(?:bình\s*luận\s*(?:dưới|vào|trên|lại)?\s*bài|comment\s*(?:dưới|vào|trên|bài|lại)|để\s*lại\s*bình\s*luận|thả\s*comment|commented\s+on|left\s+a\s+comment)/i;

export interface ShowbizPhoneUnreadCounts {
  dmUnread: number;
  groupUnread: number;
  commentUnread: number;
  beefUnread: number;
  totalInboxUnread: number;
  totalAllUnread: number;
  latestUnreadNotification: ShowbizPhoneNotificationItem | null;
}

export function countShowbizPhoneUnread(
  phone: ShowbizPhoneState | undefined,
): ShowbizPhoneUnreadCounts {
  if (!phone) {
    return {
      dmUnread: 0,
      groupUnread: 0,
      commentUnread: 0,
      beefUnread: 0,
      totalInboxUnread: 0,
      totalAllUnread: 0,
      latestUnreadNotification: null,
    };
  }
  const dmUnread = (phone.contacts || []).reduce(
    (sum, c) => sum + Math.max(0, c.unreadCount || 0),
    0,
  );
  const groupUnread = (phone.groups || []).reduce(
    (sum, g) => sum + Math.max(0, g.unreadCount || 0),
    0,
  );
  const postCommentUnread = (phone.posts || []).reduce(
    (sum, p) => sum + (p.isMc ? Math.max(0, p.unreadCommentCount || 0) : 0),
    0,
  );
  const unreadNotifs = (phone.phoneNotifications || []).filter((n) => !n.read);
  const notifCommentUnread = unreadNotifs.filter(
    (n) => n.kind === 'post_comment',
  ).length;
  const commentUnread = Math.max(postCommentUnread, notifCommentUnread);
  const beefUnread = unreadNotifs.filter((n) => n.kind === 'beef').length;
  const totalInboxUnread = dmUnread + groupUnread + commentUnread;
  const totalAllUnread = totalInboxUnread + beefUnread;

  const sortedUnread = [...unreadNotifs].sort(
    (a, b) => (b.createdAt || 0) - (a.createdAt || 0),
  );

  return {
    dmUnread,
    groupUnread,
    commentUnread,
    beefUnread,
    totalInboxUnread,
    totalAllUnread,
    latestUnreadNotification: sortedUnread[0] || null,
  };
}

interface CandidateNpc {
  name: string;
  handle: string;
  role: string;
  contactId?: string;
  avatarData?: string;
  verified?: boolean;
  followers?: number;
  matchTokens: string[];
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripNonNarrativeBlocks(raw: string): string {
  return raw
    .replace(/<think>[\s\S]*?<\/think>/gi, ' ')
    .replace(/\[(?:OOC|SYSTEM|HỆ THỐNG|GỢI Ý|CẬP NHẬT TỪ ĐIỆN THOẠI)[^\]]*\]/gi, ' ')
    .trim();
}

function collectCandidateNpcs(
  state: ArkState,
  phone: ShowbizPhoneState,
  mcKeys: Set<string>,
): CandidateNpc[] {
  const byKey = new Map<string, CandidateNpc>();

  const register = (cand: Omit<CandidateNpc, 'matchTokens'>) => {
    const cleanName = cand.name.trim();
    if (cleanName.length < 2) return;
    const key = normalizeCharacterKey(cleanName);
    if (!key || mcKeys.has(key)) return;
    if (byKey.has(key)) return;

    const tokens = new Set<string>();
    tokens.add(cleanName);
    const shortName = cleanName.split('(')[0].trim();
    if (shortName.length >= 2) tokens.add(shortName);
    if (cand.handle && cand.handle.startsWith('@') && cand.handle.length >= 4) {
      tokens.add(cand.handle.trim());
    }
    byKey.set(key, {
      ...cand,
      name: cleanName,
      matchTokens: Array.from(tokens).sort((a, b) => b.length - a.length),
    });
  };

  for (const c of phone.contacts || []) {
    if (!c.name || c.name.trim().length < 2) continue;
    register({
      name: c.name,
      handle: c.handle,
      role: c.role || 'Nghệ sĩ / Showbiz',
      contactId: c.id,
      avatarData: c.avatarData,
      verified: c.verified,
      followers: c.followers,
    });
  }

  for (const pt of state.portraitBank?.portraits || []) {
    const n = (pt.name || '').trim();
    if (n.length < 2 || pt.isMc) continue;
    const cleanHandle = `@${n.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 18) || 'npc'}`;
    register({
      name: n,
      handle: cleanHandle,
      role: pt.role || 'Nhân vật trong truyện',
      avatarData: pt.imageData,
      verified: true,
    });
  }

  for (const cs of state.memory?.characterStates || []) {
    const n = (cs.name || '').trim();
    if (n.length < 2) continue;
    const cleanHandle = `@${n.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 18) || 'npc'}`;
    register({
      name: n,
      handle: cleanHandle,
      role: cs.status || 'Nhân vật trong truyện',
      verified: true,
    });
  }

  for (const npc of SHOWBIZ_NPC_DIRECTORY) {
    const shortName = npc.name.split('(')[0].trim();
    register({
      name: shortName,
      handle: npc.handle,
      role: npc.role,
      verified: npc.verified,
      followers: npc.followers,
    });
  }

  return Array.from(byKey.values());
}

/**
 * Trích xuất nội dung tin nhắn/bình luận thực sự có trong chính văn (trong ngoặc kép hoặc sau dấu hai chấm).
 * Tuyệt đối KHÔNG tự bịa nội dung mặc định nếu chính văn không viết lời nhắn cụ thể.
 */
function extractExplicitMessageBody(
  clause: string,
  nextClause?: string,
): string | null {
  const tryQuoted = (src: string): string | null => {
    const m = /["“«]([^"”»\n]{3,220})["”»]/.exec(src);
    if (m && m[1].trim().length >= 3) return m[1].trim();
    return null;
  };

  const quotedHere = tryQuoted(clause);
  if (quotedHere) return quotedHere;

  // Colon-delimited message content within the same clause (e.g., "Travis nhắn: Hẹn tối nay ở studio nhé")
  const colonMatch = /:\s*([^\n]{4,200})$/.exec(clause.trim());
  if (colonMatch && colonMatch[1]) {
    const cleaned = colonMatch[1].replace(/^["“«'\s]+|["”»'\s]+$/g, '').trim();
    if (cleaned.length >= 4 && !/^(?:với|rằng|nhưng|khi|vì)\b/i.test(cleaned)) {
      return cleaned;
    }
  }

  // Next line/sentence immediately contains a standalone quoted message body
  if (nextClause) {
    const trimmedNext = nextClause.trim();
    if (/^["“«]/.test(trimmedNext)) {
      const qNext = tryQuoted(trimmedNext);
      if (qNext) return qNext;
    }
  }

  return null;
}

function matchNpcInClause(
  clause: string,
  candidates: CandidateNpc[],
  mode: 'dm' | 'comment',
): CandidateNpc | null {
  if (!clause.trim() || NEGATIVE_OR_MC_SENDING_RE.test(clause)) {
    return null;
  }

  for (const npc of candidates) {
    for (const token of npc.matchTokens) {
      const tokenEsc = escapeRegExp(token);
      if (mode === 'dm') {
        // Pattern 1: "<NPC> ... (vừa/mới/đã) nhắn tin / gửi DM / nhắn riêng ..."
        const afterRe = new RegExp(
          `(?:^|[\\s,.;:!?(\\[—–-])${tokenEsc}(?:[^.!?\n]{0,42})${EXPLICIT_DM_SEND_AFTER_NPC_RE.source}`,
          'i',
        );
        if (afterRe.test(clause)) {
          return npc;
        }
        // Pattern 2: "tin nhắn mới từ <NPC>" / "DM từ <NPC>"
        const fromRe = new RegExp(
          `${EXPLICIT_DM_FROM_NPC_RE.source}(?:[^.!?\n]{0,16})${tokenEsc}(?=$|[\\s,.;:!?)"'”»\\]—–-])`,
          'i',
        );
        if (fromRe.test(clause)) {
          return npc;
        }
      } else {
        // Comment mode: "<NPC> ... bình luận dưới bài / comment ..."
        const commentRe = new RegExp(
          `(?:^|[\\s,.;:!?(\\[—–-])${tokenEsc}(?:[^.!?\n]{0,42})${EXPLICIT_COMMENT_AFTER_NPC_RE.source}`,
          'i',
        );
        if (commentRe.test(clause)) {
          return npc;
        }
      }
    }
  }

  return null;
}

/**
 * Quét CHỈ chính văn assistant của lượt truyện vừa hoàn thành để ghi nhận tin nhắn DM hoặc bình luận
 * khi và chỉ khi có hành động gửi tin/bình luận trực tiếp từ một NPC cụ thể kèm nội dung thật trong truyện.
 * Không bao giờ tự bịa tin nhắn hay gán nhầm NPC đầu danh bạ (như Travis) khi qua lượt / đổi trang / đồng bộ.
 */
export function detectAndIngestStoryNpcPhoneActivity(
  state: ArkState,
  phone: ShowbizPhoneState,
  latestTurn: Turn | undefined,
): {
  nextPhone: ShowbizPhoneState;
  changed: boolean;
  newNotifications: ShowbizPhoneNotificationItem[];
} {
  if (!latestTurn || !latestTurn.id || !latestTurn.assistant) {
    return { nextPhone: phone, changed: false, newNotifications: [] };
  }

  const processedIds = phone.processedPhoneActivityTurnIds || [];
  if (processedIds.includes(latestTurn.id)) {
    return { nextPhone: phone, changed: false, newNotifications: [] };
  }

  // Strictly scan ONLY assistant narrative prose (never user prompts or meta tags)
  const narrativeText = stripNonNarrativeBlocks(latestTurn.assistant);
  if (!narrativeText) {
    return { nextPhone: phone, changed: false, newNotifications: [] };
  }

  const mc = getShowbizMcProfile(state);
  const mcKeys = new Set(
    [mc.name, mc.realName, phone.customDisplayName, state.player?.name]
      .map((s) => normalizeCharacterKey(s || ''))
      .filter((s) => s.length >= 2),
  );

  const candidates = collectCandidateNpcs(state, phone, mcKeys);
  if (candidates.length === 0) {
    return { nextPhone: phone, changed: false, newNotifications: [] };
  }

  // Split into natural lines/sentences so NPC name and messaging verb must co-occur in the SAME event
  const clauses = narrativeText
    .split(/(?:\r?\n+|(?<=[.!?…])\s+)/)
    .map((s) => s.trim())
    .filter(Boolean);

  let matchedDm: { npc: CandidateNpc; text: string } | null = null;
  let matchedComment: { npc: CandidateNpc; text: string } | null = null;

  for (let i = 0; i < clauses.length; i += 1) {
    const clause = clauses[i];
    const nextClause = clauses[i + 1];

    if (!matchedDm) {
      const dmNpc = matchNpcInClause(clause, candidates, 'dm');
      if (dmNpc) {
        const body = extractExplicitMessageBody(clause, nextClause);
        if (body) {
          matchedDm = { npc: dmNpc, text: body };
        }
      }
    }

    if (!matchedComment) {
      const commentNpc = matchNpcInClause(clause, candidates, 'comment');
      if (commentNpc) {
        const body = extractExplicitMessageBody(clause, nextClause);
        if (body) {
          matchedComment = { npc: commentNpc, text: body };
        }
      }
    }

    if (matchedDm && matchedComment) break;
  }

  if (!matchedDm && !matchedComment) {
    return { nextPhone: phone, changed: false, newNotifications: [] };
  }

  const now = Date.now();
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  let nextContacts = [...(phone.contacts || [])];
  let nextDmThreads = { ...(phone.dmThreads || {}) };
  let nextPosts = [...(phone.posts || [])];
  const newNotifications: ShowbizPhoneNotificationItem[] = [];

  if (matchedDm) {
    const { npc, text: dmText } = matchedDm;
    const npcKey = normalizeCharacterKey(npc.name);
    let contact: ShowbizPhoneContact | undefined = nextContacts.find(
      (c) =>
        (npc.contactId && c.id === npc.contactId) ||
        normalizeCharacterKey(c.name) === npcKey,
    );
    if (!contact) {
      contact = {
        id: `sb_story_dm_${npcKey.replace(/\s+/g, '_')}_${now}`,
        name: npc.name,
        handle: npc.handle,
        role: npc.role,
        relation: 'Tương tác trong cốt truyện',
        source: 'save_npc',
        contactChannel: 'known',
        verified: npc.verified ?? true,
        ...(npc.followers ? { followers: npc.followers } : {}),
        ...(npc.avatarData ? { avatarData: npc.avatarData } : {}),
        unreadCount: 0,
        addedAt: now,
        lastActiveAt: now,
      };
      nextContacts = [contact, ...nextContacts];
    }

    const existingThread = nextDmThreads[contact.id] || [];
    const normalizedNewText = normalizeCharacterKey(dmText);
    const isDuplicateRecent = existingThread
      .slice(-6)
      .some((m) => !m.isMc && normalizeCharacterKey(m.text) === normalizedNewText);

    if (!isDuplicateRecent) {
      const newMsg: ShowbizPhoneMessage = {
        id: `sb_msg_story_${latestTurn.id}_${now}`,
        senderId: contact.id,
        senderName: contact.name,
        text: dmText,
        createdAt: now,
        isMc: false,
        incomingSource: 'npc',
        storyClockMinutes: stamp.clockMinutes,
        storyDateLabel: stamp.dateLabel,
      };

      nextDmThreads = {
        ...nextDmThreads,
        [contact.id]: [...existingThread, newMsg].slice(-120),
      };

      nextContacts = nextContacts.map((c) =>
        c.id === contact!.id
          ? {
              ...c,
              unreadCount: Math.min(99, (c.unreadCount || 0) + 1),
              lastActiveAt: now,
            }
          : c,
      );

      newNotifications.push({
        id: `notif_dm_${latestTurn.id}_${now}`,
        kind: 'dm',
        senderName: contact.name,
        senderHandle: contact.handle,
        preview: dmText.slice(0, 120),
        targetId: contact.id,
        targetTitle: contact.name,
        read: false,
        createdAt: now,
        storyDateLabel: stamp.dateLabel,
      });
    }
  }

  if (matchedComment) {
    const { npc, text: commentText } = matchedComment;
    const mcPostIdx = nextPosts.findIndex((p) => p.isMc);
    if (mcPostIdx >= 0) {
      const targetPost = nextPosts[mcPostIdx];
      const normComment = normalizeCharacterKey(commentText);
      const isDuplicateComment = (targetPost.comments || [])
        .slice(0, 8)
        .some((cm) => normalizeCharacterKey(cm.text) === normComment);
      if (!isDuplicateComment) {
        const newComment: ShowbizPhoneComment = {
          id: `sb_cm_story_${latestTurn.id}_${now}`,
          authorId: npc.contactId || `npc_${normalizeCharacterKey(npc.name)}`,
          authorName: npc.name,
          authorHandle: npc.handle,
          authorGroup: 'npc',
          authorBadge: npc.role.slice(0, 24),
          likes: 120 + (now % 240),
          text: commentText,
          createdAt: now,
        };
        nextPosts = nextPosts.map((p, idx) =>
          idx === mcPostIdx
            ? {
                ...p,
                comments: [newComment, ...(p.comments || [])].slice(0, 50),
                unreadCommentCount: Math.min(99, (p.unreadCommentCount || 0) + 1),
                lastRefreshedAt: now,
              }
            : p,
        );

        newNotifications.push({
          id: `notif_cm_${latestTurn.id}_${now}`,
          kind: 'post_comment',
          senderName: npc.name,
          senderHandle: npc.handle,
          preview: commentText.slice(0, 120),
          targetId: targetPost.id,
          targetTitle: targetPost.content.slice(0, 48),
          read: false,
          createdAt: now,
          storyDateLabel: stamp.dateLabel,
        });
      }
    }
  }

  if (newNotifications.length === 0) {
    return { nextPhone: phone, changed: false, newNotifications: [] };
  }

  return {
    nextPhone: {
      ...phone,
      contacts: nextContacts,
      dmThreads: nextDmThreads,
      posts: nextPosts,
      phoneNotifications: [
        ...newNotifications,
        ...(phone.phoneNotifications || []),
      ].slice(0, 40),
      processedPhoneActivityTurnIds: [
        ...processedIds,
        latestTurn.id,
      ].slice(-60),
      stateRevision: (phone.stateRevision || 0) + 1,
    },
    changed: true,
    newNotifications,
  };
}

export function markPostCommentsAsRead(
  phone: ShowbizPhoneState,
  postId?: string,
): ShowbizPhoneState {
  const nextPosts = (phone.posts || []).map((p) => {
    if (!p.unreadCommentCount) return p;
    if (postId && p.id !== postId) return p;
    return { ...p, unreadCommentCount: undefined };
  });
  const nextNotifs = (phone.phoneNotifications || []).map((n) => {
    if (n.kind !== 'post_comment' || n.read) return n;
    if (postId && n.targetId !== postId) return n;
    return { ...n, read: true };
  });
  return {
    ...phone,
    posts: nextPosts,
    phoneNotifications: nextNotifs,
  };
}

export function markAllPhoneNotificationsAsRead(
  phone: ShowbizPhoneState,
): ShowbizPhoneState {
  return {
    ...phone,
    contacts: (phone.contacts || []).map((c) =>
      c.unreadCount ? { ...c, unreadCount: undefined } : c,
    ),
    groups: (phone.groups || []).map((g) =>
      g.unreadCount ? { ...g, unreadCount: undefined } : g,
    ),
    posts: (phone.posts || []).map((p) =>
      p.unreadCommentCount ? { ...p, unreadCommentCount: undefined } : p,
    ),
    phoneNotifications: (phone.phoneNotifications || []).map((n) =>
      n.read ? n : { ...n, read: true },
    ),
  };
}

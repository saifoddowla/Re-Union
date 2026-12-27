// Shared metadata + helpers for the community feed ("আড্ডা").
import { toBn, bnDate } from './format';

// Reaction palette — order matters (used by the reaction picker later).
export const REACTIONS = [
  { key: 'like', emoji: '👍', label: 'লাইক' },
  { key: 'love', emoji: '❤️', label: 'ভালোবাসা' },
  { key: 'care', emoji: '🥰', label: 'যত্ন' },
  { key: 'haha', emoji: '😂', label: 'হাহা' },
  { key: 'wow', emoji: '😮', label: 'অবাক' },
  { key: 'sad', emoji: '😢', label: 'দুঃখ' },
  { key: 'angry', emoji: '😠', label: 'রাগ' },
];
export const REACTION_MAP = Object.fromEntries(REACTIONS.map((r) => [r.key, r]));

// Report reasons (member report dialog, Step 12).
export const REPORT_REASONS = [
  { key: 'spam', label: 'স্প্যাম' },
  { key: 'harassment', label: 'হয়রানি' },
  { key: 'hate', label: 'বিদ্বেষমূলক' },
  { key: 'violence', label: 'সহিংসতা' },
  { key: 'nudity', label: 'অশ্লীলতা' },
  { key: 'misinformation', label: 'বিভ্রান্তিকর তথ্য' },
  { key: 'personal_info', label: 'ব্যক্তিগত তথ্য ফাঁস' },
  { key: 'other', label: 'অন্যান্য' },
];

// Bengali "time ago" — falls back to a full date beyond a week.
export function bnRelativeTime(input) {
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  const secs = Math.floor((Date.now() - d.getTime()) / 1000);
  if (secs < 45) return 'এইমাত্র';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${toBn(mins)} মিনিট আগে`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${toBn(hours)} ঘণ্টা আগে`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${toBn(days)} দিন আগে`;
  return bnDate(d);
}

// Total reactions across all types.
export function totalReactions(reactionCounts = {}) {
  return REACTIONS.reduce((sum, r) => sum + (reactionCounts[r.key] || 0), 0);
}

// Top-N reaction emojis present on a target (for the summary row).
export function topReactionEmojis(reactionCounts = {}, n = 3) {
  return REACTIONS.filter((r) => (reactionCounts[r.key] || 0) > 0)
    .sort((a, b) => (reactionCounts[b.key] || 0) - (reactionCounts[a.key] || 0))
    .slice(0, n)
    .map((r) => r.emoji);
}

// Build an embeddable player URL for a parsed video link.
export function videoEmbedUrl(video) {
  if (!video) return null;
  if (video.provider === 'youtube' && video.embedId) return `https://www.youtube.com/embed/${video.embedId}`;
  if (video.provider === 'vimeo' && video.embedId) return `https://player.vimeo.com/video/${video.embedId}`;
  return null; // non-embeddable → render as a link
}

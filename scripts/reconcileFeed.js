/* Recompute denormalized feed counters from source-of-truth collections.
 * Fixes any drift from optimistic $inc (Reaction/Comment/PostView/Report are truth).
 *
 *   node scripts/reconcileFeed.js        # report drift only (read-only)
 *   node scripts/reconcileFeed.js --fix  # apply corrections
 *
 * Counter semantics (must match the controllers):
 *   Post.reactionCounts.<type> = active Reactions of that type on the post
 *   Post.counts.reactions      = sum of the above
 *   Post.counts.comments       = non-removed Comments on the post (top-level + replies)
 *   Post.counts.uniqueViews    = distinct PostView rows for the post
 *   Post.counts.reports        = open/reviewing Reports on the post
 *   Comment.reactionCounts.<t> = active Reactions of that type on the comment
 *   Comment.counts.reactions   = sum of the above
 *   Comment.counts.replies     = non-removed direct child Comments
 *   Comment.counts.reports     = open/reviewing Reports on the comment
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');

const Post = require('../src/models/Post');
const Comment = require('../src/models/Comment');
const Reaction = require('../src/models/Reaction');
const PostView = require('../src/models/PostView');
const Report = require('../src/models/Report');

const REACTION_TYPES = ['like', 'love', 'care', 'haha', 'wow', 'sad', 'angry'];
const FIX = process.argv.includes('--fix');
const MONGO_URI = process.env.MONGO_URI;

const emptyReactionCounts = () => REACTION_TYPES.reduce((a, t) => ({ ...a, [t]: 0 }), {});

async function buildReactionMap() {
  const rows = await Reaction.aggregate([
    { $match: { status: 'active' } },
    { $group: { _id: { target: '$target', type: '$type' }, n: { $sum: 1 } } },
  ]);
  const map = new Map(); // targetId → { type: n, __total }
  for (const r of rows) {
    const key = String(r._id.target);
    const cur = map.get(key) || { ...emptyReactionCounts(), __total: 0 };
    if (REACTION_TYPES.includes(r._id.type)) {
      cur[r._id.type] = r.n;
      cur.__total += r.n;
    }
    map.set(key, cur);
  }
  return map;
}

async function toCountMap(model, matchStage, groupId) {
  const pipeline = [];
  if (matchStage) pipeline.push({ $match: matchStage });
  pipeline.push({ $group: { _id: groupId, n: { $sum: 1 } } });
  const rows = await model.aggregate(pipeline);
  const map = new Map();
  for (const r of rows) if (r._id) map.set(String(r._id), r.n);
  return map;
}

const num = (v) => v || 0;

async function run() {
  if (!MONGO_URI) throw new Error('MONGO_URI missing');
  await mongoose.connect(MONGO_URI);
  console.log(`\n🔧 Feed counter reconcile — mode: ${FIX ? 'FIX' : 'REPORT ONLY'}\n`);

  const [reactMap, postComments, commentReplies, postViews, openReportsByTarget] = await Promise.all([
    buildReactionMap(),
    toCountMap(Comment, { status: { $ne: 'removed' } }, '$post'),
    toCountMap(Comment, { status: { $ne: 'removed' }, parent: { $ne: null } }, '$parent'),
    toCountMap(PostView, null, '$post'),
    toCountMap(Report, { status: { $in: ['open', 'reviewing'] } }, '$target'),
  ]);

  let postDrift = 0;
  let commentDrift = 0;
  const postOps = [];
  const commentOps = [];

  // ── Posts ──
  const posts = await Post.find({}).select('counts reactionCounts').lean();
  for (const p of posts) {
    const id = String(p._id);
    const rc = reactMap.get(id) || { ...emptyReactionCounts(), __total: 0 };
    const want = {
      reactionCounts: emptyReactionCounts(),
      'counts.reactions': rc.__total,
      'counts.comments': num(postComments.get(id)),
      'counts.uniqueViews': num(postViews.get(id)),
      'counts.reports': num(openReportsByTarget.get(id)),
    };
    REACTION_TYPES.forEach((t) => { want.reactionCounts[t] = rc[t] || 0; });

    const cur = p.counts || {};
    const curRc = p.reactionCounts || {};
    const changed =
      num(cur.reactions) !== want['counts.reactions'] ||
      num(cur.comments) !== want['counts.comments'] ||
      num(cur.uniqueViews) !== want['counts.uniqueViews'] ||
      num(cur.reports) !== want['counts.reports'] ||
      REACTION_TYPES.some((t) => num(curRc[t]) !== want.reactionCounts[t]);

    if (changed) {
      postDrift += 1;
      if (postDrift <= 20) {
        console.log(`  Post ${id}: reactions ${num(cur.reactions)}→${want['counts.reactions']}, comments ${num(cur.comments)}→${want['counts.comments']}, views ${num(cur.uniqueViews)}→${want['counts.uniqueViews']}, reports ${num(cur.reports)}→${want['counts.reports']}`);
      }
      postOps.push({ updateOne: { filter: { _id: p._id }, update: { $set: {
        reactionCounts: want.reactionCounts,
        'counts.reactions': want['counts.reactions'],
        'counts.comments': want['counts.comments'],
        'counts.uniqueViews': want['counts.uniqueViews'],
        'counts.reports': want['counts.reports'],
      } } } });
    }
  }

  // ── Comments ──
  const comments = await Comment.find({}).select('counts reactionCounts').lean();
  for (const c of comments) {
    const id = String(c._id);
    const rc = reactMap.get(id) || { ...emptyReactionCounts(), __total: 0 };
    const want = {
      reactionCounts: emptyReactionCounts(),
      reactions: rc.__total,
      replies: num(commentReplies.get(id)),
      reports: num(openReportsByTarget.get(id)),
    };
    REACTION_TYPES.forEach((t) => { want.reactionCounts[t] = rc[t] || 0; });

    const cur = c.counts || {};
    const curRc = c.reactionCounts || {};
    const changed =
      num(cur.reactions) !== want.reactions ||
      num(cur.replies) !== want.replies ||
      num(cur.reports) !== want.reports ||
      REACTION_TYPES.some((t) => num(curRc[t]) !== want.reactionCounts[t]);

    if (changed) {
      commentDrift += 1;
      commentOps.push({ updateOne: { filter: { _id: c._id }, update: { $set: {
        reactionCounts: want.reactionCounts,
        'counts.reactions': want.reactions,
        'counts.replies': want.replies,
        'counts.reports': want.reports,
      } } } });
    }
  }

  console.log(`\n📊 Drift: ${postDrift} post(s), ${commentDrift} comment(s) out of ${posts.length}/${comments.length}.`);

  if (FIX && (postOps.length || commentOps.length)) {
    if (postOps.length) await Post.bulkWrite(postOps);
    if (commentOps.length) await Comment.bulkWrite(commentOps);
    console.log(`✅ Applied ${postOps.length} post + ${commentOps.length} comment corrections.`);
  } else if (!FIX && (postDrift || commentDrift)) {
    console.log('ℹ️  Run with --fix to apply corrections.');
  } else {
    console.log('✅ All counters consistent.');
  }

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((e) => { console.error('reconcile failed:', e.message); process.exit(1); });

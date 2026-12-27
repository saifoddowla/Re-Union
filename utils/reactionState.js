const { Reaction } = require('../models');

// For a viewer, return a map { targetId: reactionType } of their ACTIVE reactions
// across a set of targets — so feed/comment lists can show "you reacted 💛".
const getMyReactions = async (targetType, ids, userId) => {
  const map = {};
  if (!userId || !Array.isArray(ids) || ids.length === 0) return map;
  const rows = await Reaction.find({
    targetType,
    target: { $in: ids },
    user: userId,
    status: 'active',
  })
    .select('target type')
    .lean();
  rows.forEach((r) => {
    map[String(r.target)] = r.type;
  });
  return map;
};

module.exports = { getMyReactions };

'use client';

import { useState } from 'react';
import api from './api';
import { totalReactions } from './feedHelpers';

// Shared optimistic reaction state for a Post or Comment.
// Returns { myReaction, rc, total, react(type) } — react toggles/switches.
export default function useReaction(target, targetType = 'Post') {
  const path = targetType === 'Comment' ? 'comments' : 'posts';
  const [myReaction, setMyReaction] = useState(target.myReaction || null);
  const [rc, setRc] = useState({ ...(target.reactionCounts || {}) });

  const react = async (type) => {
    const prev = { myReaction, rc: { ...rc } };
    const next = { ...rc };
    const removing = myReaction === type;
    if (removing) {
      next[type] = Math.max(0, (next[type] || 0) - 1);
      setMyReaction(null);
    } else {
      if (myReaction) next[myReaction] = Math.max(0, (next[myReaction] || 0) - 1);
      next[type] = (next[type] || 0) + 1;
      setMyReaction(type);
    }
    setRc(next);
    try {
      if (removing) await api.delete(`/feed/${path}/${target._id}/reaction`);
      else await api.put(`/feed/${path}/${target._id}/reaction`, { type });
    } catch (_) {
      setMyReaction(prev.myReaction);
      setRc(prev.rc);
    }
  };

  return { myReaction, rc, total: totalReactions(rc), react };
}

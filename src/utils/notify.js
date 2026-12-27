const Notification = require('../models/Notification');
const logger = require('../config/logger');
const sseHub = require('./sseHub');

// Push a freshly-created notification to any live SSE stream (best-effort).
const pushLive = (notif) => {
  try {
    sseHub.publish(notif.recipient, 'notification', {
      _id: notif._id,
      type: notif.type,
      messageBn: notif.messageBn,
      messageEn: notif.messageEn,
      entityType: notif.entityType,
      entity: notif.entity,
      post: notif.post,
      actor: notif.actor,
      isRead: false,
      createdAt: notif.createdAt,
    });
  } catch (_) {
    /* streaming must never break notification creation */
  }
};

// Create an in-app notification. Fire-and-forget friendly: never throws into the
// request path — a failed notification must not fail the underlying action.
//
//   notify({ recipient, actor, type, entityType, entity, post, messageBn, messageEn })
//
// Rules:
//  - Skips self-notification (actor === recipient).
//  - Skips when recipient is missing.
const notify = async ({ recipient, actor, type, entityType, entity, post, messageBn, messageEn = '' }) => {
  try {
    if (!recipient || !type || !messageBn) return null;
    if (actor && String(actor) === String(recipient)) return null;

    const notif = await Notification.create({
      recipient,
      actor,
      type,
      entityType,
      entity,
      post,
      messageBn,
      messageEn,
    });
    pushLive(notif);
    return notif;
  } catch (err) {
    logger.error(`notify failed (${type}): ${err.message}`);
    return null;
  }
};

// Bulk fan-out to many recipients (deduped, self excluded). Used for e.g.
// notifying every participant in a comment thread. Best-effort, never throws.
const notifyMany = async (recipients = [], payload = {}) => {
  try {
    const seen = new Set();
    const docs = [];
    for (const recipient of recipients) {
      if (!recipient) continue;
      const key = String(recipient);
      if (seen.has(key)) continue;
      if (payload.actor && key === String(payload.actor)) continue;
      seen.add(key);
      docs.push({ ...payload, recipient });
    }
    if (!docs.length) return [];
    const created = await Notification.insertMany(docs, { ordered: false });
    created.forEach(pushLive);
    return created;
  } catch (err) {
    logger.error(`notifyMany failed (${payload.type}): ${err.message}`);
    return [];
  }
};

module.exports = { notify, notifyMany };

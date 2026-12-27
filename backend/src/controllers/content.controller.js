const asyncHandler = require('../utils/asyncHandler');
const crudFactory = require('../utils/crudFactory');
const { Sponsor, Gallery, CommitteeMember, EventTimeline, Notice, Contact, Subscriber, Video, LeaderMessage } = require('../models');

/* ── Sponsors ── (public read) */
exports.sponsors = crudFactory(Sponsor, { sort: { order: 1, amount: -1 }, publicFilter: { isActive: true } });

/* ── Gallery ── (public read) */
exports.gallery = crudFactory(Gallery, { sort: { order: 1, createdAt: -1 } });

/* ── Featured YouTube videos ── (public read, moderator+ write) */
exports.videos = crudFactory(Video, { sort: { order: 1, createdAt: -1 } });

/* ── Leadership messages / বাণী ── (public read, moderator+ write) */
exports.leaderMessages = crudFactory(LeaderMessage, { sort: { order: 1, createdAt: 1 } });

/* ── Committee ── (public read) */
exports.committee = crudFactory(CommitteeMember, { sort: { order: 1 } });

/* ── Event timeline ── (public read) */
exports.timeline = crudFactory(EventTimeline, { sort: { order: 1 } });

/* ── Notices ── (audience-aware) */
const noticeCrud = crudFactory(Notice);
exports.notices = {
  ...noticeCrud,
  // Public sees only published public notices; members also see member notices.
  list: asyncHandler(async (req, res) => {
    const filter = { isPublished: true };
    if (!req.user) filter.audience = 'public';
    const { category, limit } = req.query;
    if (category) filter.category = category;
    let query = Notice.find(filter).sort({ publishedAt: -1 });
    if (limit) query = query.limit(Number(limit));
    res.json({ success: true, data: await query });
  }),
  create: asyncHandler(async (req, res) => {
    const notice = await Notice.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: notice });
  }),
};

/* ── Contact messages ── */
exports.contact = {
  // POST /api/contact (public)
  create: asyncHandler(async (req, res) => {
    await Contact.create(req.body);
    res.status(201).json({ success: true, message: 'আপনার বার্তা পাঠানো হয়েছে। ধন্যবাদ!' });
  }),
  // GET /api/contact (admin)
  list: asyncHandler(async (req, res) => {
    const items = await Contact.find().sort({ createdAt: -1 });
    res.json({ success: true, data: items });
  }),
  // DELETE /api/contact/:id (admin)
  remove: asyncHandler(async (req, res) => {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'বার্তা মুছে ফেলা হয়েছে' });
  }),
};

/* ── SMS update subscribers ── */
exports.subscriber = {
  // POST /api/subscribe (public)
  create: asyncHandler(async (req, res) => {
    const phone = String(req.body.phone || '').trim();
    if (!/^01[3-9]\d{8}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'সঠিক ১১-ডিজিটের মোবাইল নম্বর দিন (যেমন ০১৭XXXXXXXX)।' });
    }
    // Idempotent — re-subscribing the same number is not an error.
    await Subscriber.updateOne({ phone }, { $setOnInsert: { phone }, $set: { active: true } }, { upsert: true });
    res.status(201).json({ success: true, message: 'সাবস্ক্রিপশন সফল! এখন থেকে সব আপডেট SMS-এ পাবেন।' });
  }),
  // GET /api/subscribe (admin)
  list: asyncHandler(async (req, res) => {
    const items = await Subscriber.find().sort({ createdAt: -1 });
    res.json({ success: true, data: items });
  }),
  // DELETE /api/subscribe/:id (admin)
  remove: asyncHandler(async (req, res) => {
    await Subscriber.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'সাবস্ক্রাইবার মুছে ফেলা হয়েছে' });
  }),
};

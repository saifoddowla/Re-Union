const asyncHandler = require('./asyncHandler');
const ApiError = require('./ApiError');

// Generates standard list/create/update/delete handlers for a Mongoose model.
// `sort` controls list ordering. `publicFilter` optionally narrows public reads.
module.exports = function crudFactory(Model, { sort = { createdAt: -1 }, publicFilter = null } = {}) {
  return {
    list: asyncHandler(async (req, res) => {
      const filter = !req.user && publicFilter ? publicFilter : {};
      const items = await Model.find(filter).sort(sort);
      res.json({ success: true, data: items });
    }),
    getOne: asyncHandler(async (req, res) => {
      const item = await Model.findById(req.params.id);
      if (!item) throw ApiError.notFound();
      res.json({ success: true, data: item });
    }),
    create: asyncHandler(async (req, res) => {
      const item = await Model.create(req.body);
      res.status(201).json({ success: true, data: item });
    }),
    update: asyncHandler(async (req, res) => {
      const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) throw ApiError.notFound();
      res.json({ success: true, data: item });
    }),
    remove: asyncHandler(async (req, res) => {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) throw ApiError.notFound();
      res.json({ success: true, message: 'মুছে ফেলা হয়েছে' });
    }),
  };
};

const express = require('express');
const { protect } = require('../middleware/auth');
const { atLeast } = require('../middleware/rbac');
const { optionalAuth } = require('../middleware/auth');

// Builds a router: public (or optional-auth) reads + role-gated writes.
//   crudRouter(ctrl, { writeRole: 'admin', optionalAuthRead: true })
module.exports = function crudRouter(ctrl, { writeRole = 'admin', optionalAuthRead = false } = {}) {
  const router = express.Router();
  const readGuards = optionalAuthRead ? [optionalAuth] : [];

  router.get('/', ...readGuards, ctrl.list);
  if (ctrl.getOne) router.get('/:id', ...readGuards, ctrl.getOne);
  router.post('/', protect, atLeast(writeRole), ctrl.create);
  if (ctrl.update) router.put('/:id', protect, atLeast(writeRole), ctrl.update);
  if (ctrl.remove) router.delete('/:id', protect, atLeast(writeRole), ctrl.remove);
  return router;
};

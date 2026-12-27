const router = require('express').Router();
const ctrl = require('../controllers/stats.controller');

// All public — power the live homepage dashboard
router.get('/overview', ctrl.overview);
router.get('/finance-summary', ctrl.financeSummary);
router.get('/batch-participation', ctrl.batchParticipation);
router.get('/monthly-registrations', ctrl.monthlyRegistrations);

module.exports = router;

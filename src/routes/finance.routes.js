const router = require('express').Router();
const { protect, optionalAuth } = require('../middleware/auth');
const { atLeast } = require('../middleware/rbac');
const ctrl = require('../controllers/finance.controller');

// Donations — public sees public leaderboard; members see all
router.get('/donations', optionalAuth, ctrl.listDonations);

// Detailed report — members and above
router.get('/report', protect, ctrl.detailedReport);

// Ledger / audit — admin only
router.get('/ledger', protect, atLeast('admin'), ctrl.ledger);

// Expenses (admin)
router.get('/expenses', protect, atLeast('admin'), ctrl.listExpenses);
router.post('/expenses', protect, atLeast('admin'), ctrl.createExpense);
router.put('/expenses/:id', protect, atLeast('admin'), ctrl.updateExpense);
router.delete('/expenses/:id', protect, atLeast('admin'), ctrl.deleteExpense);

// Donations management (admin)
router.post('/donations', protect, atLeast('admin'), ctrl.createDonation);
router.put('/donations/:id', protect, atLeast('admin'), ctrl.updateDonation);
router.delete('/donations/:id', protect, atLeast('admin'), ctrl.deleteDonation);

module.exports = router;

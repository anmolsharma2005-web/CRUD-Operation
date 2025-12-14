const express = require('express');
const router = express.Router();
const controller = require('../controllers/flatsController');

router.post('/', controller.createFlat);
router.post('/:flatNo/charges', controller.addCharge);
router.post('/:flatNo/add-charge', controller.addCharge);
router.put('/:flatNo/charges/:date', controller.updateCharge);
router.get('/:flatNo/history/:year', controller.getFlatHistory);
router.get('/dashboard', controller.getDashboardSummary);
router.get('/with-status', controller.getAllFlatsWithStatus);
router.get('/:flatNo', controller.getFlatByNo);
router.delete('/:flatNo', controller.deleteFlat);
router.delete('/:flatNo/charges/:date', controller.deleteCharge);

module.exports = router;

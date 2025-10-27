const express = require('express');
const router = express.Router();
const loansController = require('../controllers/loansController');

router.post('/', loansController.createLoan);
router.get('/', loansController.listLoans);
router.post('/:id/return', loansController.returnLoan); // marcar devolução

module.exports = router;

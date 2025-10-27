const express = require('express');
const router = express.Router();
const booksController = require('../controllers/booksController');

router.post('/', booksController.createBook);
router.get('/', booksController.listBooks);

module.exports = router;

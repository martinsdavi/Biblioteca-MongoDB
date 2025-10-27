const express = require('express');
const router = express.Router();
const authorsController = require('../controllers/authorsController');

router.post('/', authorsController.createAuthor);
router.get('/', authorsController.listAuthors);

module.exports = router;

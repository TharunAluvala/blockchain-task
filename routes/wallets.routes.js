const { Router } = require('express');
const { apiLimiter } = require('../middleware/rateLimit.middleware');
const { generateWallet } = require('../controllers/wallet.controller');

const router = Router();

router.post('/', apiLimiter, generateWallet);

module.exports = router;
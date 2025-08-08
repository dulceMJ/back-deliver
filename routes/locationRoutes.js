const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');
const auth = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

router.post('/update', auth, checkRole(['delivery']), locationController.updateLocation);

module.exports = router;

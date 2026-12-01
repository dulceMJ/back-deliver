const express = require('express');
const router = express.Router();

const userController = require('./user.controller');

const auth = require('../../../middleware/authMiddleware');
const checkRole = require('../../../middleware/roleMiddleware');

router.get(
  '/usuarios',
  auth,
  checkRole(['admin']),
  userController.getAllUsers
);

module.exports = router;
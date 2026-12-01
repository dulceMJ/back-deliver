
const express = require('express');
const router = express.Router();

const packageController = require('./package.controller');

const auth = require('../../../middleware/authMiddleware');
const checkRole = require('../../../middleware/roleMiddleware');

router.post(
  '/add',
  auth,
  checkRole(['admin']),
  packageController.createPackage
);

router.get(
  '/all',
  auth,
  checkRole(['admin']),
  packageController.getAllPackages
);

router.get(
  '/assigned',
  auth,
  checkRole(['delivery']),
  packageController.getMyPackages
);

router.put(
  '/:id/status',
  auth,
  checkRole(['delivery']),
  packageController.updatePackageStatus
);

module.exports = router;

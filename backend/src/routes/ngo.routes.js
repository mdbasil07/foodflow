const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');
const { getProfile, updateProfile, getIncomingRequests } = require('../controllers/ngo.controller');

// GET /api/ngo/profile — Get NGO profile
router.get('/profile', protect, authorizeRoles('ngo'), getProfile);

// PUT /api/ngo/profile — Create or update NGO profile
router.put('/profile', protect, authorizeRoles('ngo'), updateProfile);

// GET /api/ngo/requests — Get incoming donation requests
router.get('/requests', protect, authorizeRoles('ngo'), getIncomingRequests);

module.exports = router;

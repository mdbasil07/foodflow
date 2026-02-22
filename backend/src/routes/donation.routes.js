const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');
const {
    createDonation,
    sendDonationRequest,
    getMyDonations,
    getAvailableDonations,
    acceptDonation,
    updateDonationStatus,
    getAcceptedDonations,
} = require('../controllers/donation.controller');

// ─── Donor Routes ───

// POST /api/donations — Create a new donation (donor only)
router.post('/', protect, authorizeRoles('donor'), createDonation);

// GET /api/donations/mine — Get my donations (donor only)
router.get('/mine', protect, authorizeRoles('donor'), getMyDonations);

// POST /api/donations/:donationId/request — Send request to NGO(s) (donor only)
router.post('/:donationId/request', protect, authorizeRoles('donor'), sendDonationRequest);

// ─── NGO Routes ───

// GET /api/donations/available — Get available donations (NGO only)
router.get('/available', protect, authorizeRoles('ngo'), getAvailableDonations);

// GET /api/donations/accepted — Get accepted donations for this NGO
router.get('/accepted', protect, authorizeRoles('ngo'), getAcceptedDonations);

// POST /api/donations/:donationId/accept — Accept a donation (NGO only)
router.post('/:donationId/accept', protect, authorizeRoles('ngo'), acceptDonation);

// PATCH /api/donations/:donationId/status — Advance donation status (NGO only)
router.patch('/:donationId/status', protect, authorizeRoles('ngo'), updateDonationStatus);

module.exports = router;


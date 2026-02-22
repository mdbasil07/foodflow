const Donation = require('../models/Donation');
const DonationRequest = require('../models/DonationRequest');
const mongoose = require('mongoose');
const NGOProfile = require('../models/NGOProfile');
const { assessSpoilage } = require('../utils/spoilageEngine');
const { findMatchingNGOs, findMatchingNGOsFallback } = require('../utils/matchingEngine');
const { splitAllocation } = require('../utils/splitAllocation');

const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;

// ─── Valid enums (single source of truth) ───
const VALID_FOOD_TYPES = [
    'cooked_meal', 'raw_vegetables', 'raw_fruits', 'packaged_food',
    'dairy', 'bakery', 'beverages', 'grains', 'canned_food', 'other',
];
const VALID_TEMP_CONDITIONS = ['ambient', 'chilled', 'frozen', 'hot'];

/**
 * @desc    Create a new donation (Donor only)
 * @route   POST /api/donations
 * @access  Private (donor)
 */
const createDonation = async (req, res) => {
    try {
        const {
            foodType,
            category,
            quantityKg,
            cookedAt,
            packagingType,
            pickupLocation,
            latestPickupTime,
            temperatureCondition,
        } = req.body;

        // ─── 1. Validate required fields ───
        if (!foodType || quantityKg === undefined || !latestPickupTime || !pickupLocation) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: foodType, quantityKg, latestPickupTime, pickupLocation',
            });
        }

        // ─── 2. Validate foodType ───
        if (!VALID_FOOD_TYPES.includes(foodType)) {
            return res.status(400).json({
                success: false,
                message: `Invalid foodType '${foodType}'. Must be one of: ${VALID_FOOD_TYPES.join(', ')}`,
            });
        }

        // ─── 3. Validate quantity ───
        const parsedQuantity = parseFloat(quantityKg);
        if (isNaN(parsedQuantity) || parsedQuantity <= 0) {
            return res.status(400).json({
                success: false,
                message: 'quantityKg must be a positive number greater than 0',
            });
        }

        // ─── 4. Validate latestPickupTime is in the future ───
        const pickupDate = new Date(latestPickupTime);
        if (isNaN(pickupDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'latestPickupTime is not a valid date',
            });
        }
        if (pickupDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: 'latestPickupTime must be in the future',
            });
        }

        // ─── 5. Validate cookedAt is in the past (if provided) ───
        let parsedCookedAt = null;
        if (cookedAt) {
            parsedCookedAt = new Date(cookedAt);
            if (isNaN(parsedCookedAt.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: 'cookedAt is not a valid date',
                });
            }
            if (parsedCookedAt > new Date()) {
                return res.status(400).json({
                    success: false,
                    message: 'cookedAt cannot be in the future',
                });
            }
        }

        // ─── 6. Validate pickupLocation GeoJSON ───
        if (
            !pickupLocation.coordinates ||
            !Array.isArray(pickupLocation.coordinates) ||
            pickupLocation.coordinates.length !== 2
        ) {
            return res.status(400).json({
                success: false,
                message: 'pickupLocation.coordinates must be [longitude, latitude]',
            });
        }
        const [lng, lat] = pickupLocation.coordinates;
        if (typeof lng !== 'number' || typeof lat !== 'number') {
            return res.status(400).json({
                success: false,
                message: 'Coordinates must be numbers',
            });
        }
        if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
            return res.status(400).json({
                success: false,
                message: 'Coordinates out of range. Longitude: -180 to 180, Latitude: -90 to 90',
            });
        }

        // ─── 7. Validate temperatureCondition ───
        const validTemp = VALID_TEMP_CONDITIONS.includes(temperatureCondition) ? temperatureCondition : 'ambient';

        if (isDev) {
            console.log('[CreateDonation] ✅ Validation passed for donor:', req.user._id);
            console.log('[CreateDonation] Food:', foodType, '| Qty:', parsedQuantity, 'kg | Temp:', validTemp);
        }

        // ─── Step 1: Run Spoilage Engine ───
        const spoilageResult = assessSpoilage({
            foodType,
            cookedAt: parsedCookedAt,
            latestPickupTime: pickupDate,
            temperatureCondition: validTemp,
        });

        if (isDev) {
            console.log('[CreateDonation] 🧪 Spoilage Assessment:', {
                spoilageRisk: spoilageResult.spoilageRisk,
                urgencyLevel: spoilageResult.urgencyLevel,
                safeUntil: spoilageResult.safeUntil.toISOString(),
            });
        }

        // ─── Step 2: Save Donation ───
        const donation = await Donation.create({
            donor: req.user._id,
            foodType,
            category: category || 'General',
            quantityKg: parsedQuantity,
            cookedAt: parsedCookedAt,
            packagingType: packagingType || 'Standard',
            pickupLocation: {
                type: 'Point',
                coordinates: [lng, lat],
            },
            latestPickupTime: pickupDate,
            temperatureCondition: validTemp,
            spoilageRisk: spoilageResult.spoilageRisk,
            urgencyLevel: spoilageResult.urgencyLevel,
            safeUntil: spoilageResult.safeUntil,
            status: 'posted',
        });

        if (isDev) {
            console.log('[CreateDonation] 💾 Donation saved:', donation._id, '| Status: posted');
        }

        // ─── Step 3: Run Matching Engine ───
        let rankedNGOs = [];
        try {
            rankedNGOs = await findMatchingNGOs(donation, { maxDistanceKm: 50, limit: 10 });

            if (rankedNGOs.length === 0) {
                if (isDev) console.log('[CreateDonation] 🔍 No geo matches, trying fallback matcher...');
                rankedNGOs = await findMatchingNGOsFallback(donation, 10);
            }

            if (isDev) {
                console.log(`[CreateDonation] 🏢 Matched ${rankedNGOs.length} NGO(s)`);
                rankedNGOs.forEach((ngo, i) => {
                    console.log(`  #${i + 1} NGO:${String(ngo.ngoId).slice(-6)} | dist:${ngo.distanceKm ?? 'N/A'}km | cap:${ngo.availableCapacity}kg | score:${ngo.suitabilityScore ?? 'N/A'}`);
                });
            }
        } catch (matchError) {
            if (isDev) console.error('[CreateDonation] ⚠️ Matching engine error:', matchError.message);
            // Non-fatal — donation still created
        }

        // ─── Step 4: Split Allocation Preview ───
        const allocationPreview = splitAllocation(
            parsedQuantity,
            rankedNGOs.map((ngo) => ({
                ngoId: ngo.ngoId,
                availableCapacity: ngo.availableCapacity,
            }))
        );

        if (isDev) {
            console.log('[CreateDonation] ⚡ Allocation Preview:', {
                allocations: allocationPreview.allocations.length,
                remaining: allocationPreview.remainingQuantity,
            });
        }

        res.status(201).json({
            success: true,
            donation,
            spoilageAssessment: spoilageResult,
            matchedNGOs: rankedNGOs,
            allocationPreview,
        });
    } catch (error) {
        console.error('[CreateDonation] ❌ Error:', error.message);
        if (isDev) console.error(error.stack);
        res.status(500).json({
            success: false,
            message: 'Server error while creating donation',
        });
    }
};

/**
 * @desc    Send donation request to NGO(s) — commits allocation
 * @route   POST /api/donations/:donationId/request
 * @access  Private (donor)
 */
const sendDonationRequest = async (req, res) => {
    try {
        const { donationId } = req.params;
        const { ngoAllocations } = req.body;

        // ─── Validate input ───
        if (!ngoAllocations || !Array.isArray(ngoAllocations) || ngoAllocations.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'ngoAllocations must be a non-empty array of { ngoId, requestedQuantityKg }',
            });
        }

        // Validate each allocation entry
        for (const alloc of ngoAllocations) {
            if (!alloc.ngoId || !alloc.requestedQuantityKg || alloc.requestedQuantityKg <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Each allocation must have a valid ngoId and requestedQuantityKg > 0',
                });
            }
        }

        // ─── Verify donation ───
        const donation = await Donation.findById(donationId);
        if (!donation) {
            return res.status(404).json({ success: false, message: 'Donation not found' });
        }

        if (donation.donor.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'You can only send requests for your own donations' });
        }

        if (donation.status !== 'posted') {
            return res.status(400).json({
                success: false,
                message: `Donation status is '${donation.status}'. Only 'posted' donations can accept new requests.`,
            });
        }

        // ─── Over-allocation guard ───
        const totalRequested = ngoAllocations.reduce((sum, a) => sum + a.requestedQuantityKg, 0);
        if (totalRequested > donation.quantityKg * 1.001) { // 0.1% tolerance for floating point
            return res.status(400).json({
                success: false,
                message: `Over-allocation: requested ${totalRequested}kg exceeds donation of ${donation.quantityKg}kg`,
            });
        }

        // ─── Check for existing requests (compound uniqueness) ───
        const existingRequests = await DonationRequest.find({ donationId }).lean();
        const existingNgoSet = new Set(existingRequests.map(r => r.ngoId.toString()));

        const createdRequests = [];
        const skippedDuplicates = [];
        const ngoIds = [];

        for (const allocation of ngoAllocations) {
            const { ngoId, requestedQuantityKg } = allocation;

            if (existingNgoSet.has(ngoId.toString())) {
                skippedDuplicates.push(ngoId);
                if (isDev) console.log(`[SendRequest] ⏭️ Skipped duplicate for NGO: ${ngoId}`);
                continue;
            }

            const donationRequest = await DonationRequest.create({
                donationId,
                ngoId,
                requestedQuantityKg,
                status: 'pending',
            });

            createdRequests.push(donationRequest);
            ngoIds.push(ngoId);
            existingNgoSet.add(ngoId.toString()); // Prevent in-batch duplicates
        }

        // ─── Update donation ───
        if (createdRequests.length > 0) {
            donation.status = 'accepted';
            donation.assignedNGOs = [...new Set([
                ...donation.assignedNGOs.map(String),
                ...ngoIds.map(String),
            ])];
            donation.splitAllocations = ngoAllocations
                .filter(a => !skippedDuplicates.includes(a.ngoId))
                .map((a) => ({
                    ngo: a.ngoId,
                    allocatedKg: a.requestedQuantityKg,
                    status: 'pending',
                }));

            await donation.save();

            if (isDev) {
                console.log(`[SendRequest] ✅ ${createdRequests.length} request(s) created, ${skippedDuplicates.length} skipped`);
            }
        }

        res.status(201).json({
            success: true,
            message: `${createdRequests.length} request(s) created${skippedDuplicates.length > 0 ? `, ${skippedDuplicates.length} duplicate(s) skipped` : ''}`,
            requests: createdRequests,
            skippedDuplicates,
            donation,
        });
    } catch (error) {
        console.error('[SendDonationRequest] ❌ Error:', error.message);
        if (isDev) console.error(error.stack);
        res.status(500).json({
            success: false,
            message: 'Server error while sending donation requests',
        });
    }
};

/**
 * @desc    Get all donations by the logged-in donor
 * @route   GET /api/donations/mine
 * @access  Private (donor)
 */
const getMyDonations = async (req, res) => {
    try {
        const donations = await Donation.find({ donor: req.user._id })
            .sort({ createdAt: -1 })
            .populate('assignedNGOs', 'name email')
            .lean();

        if (isDev) {
            console.log(`[GetMyDonations] Returning ${donations.length} donations for donor: ${req.user._id}`);
        }

        res.status(200).json({
            success: true,
            count: donations.length,
            donations,
        });
    } catch (error) {
        console.error('[GetMyDonations] ❌ Error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching donations',
        });
    }
};

/**
 * @desc    Get available donations for the logged-in NGO
 * @route   GET /api/donations/available
 * @access  Private (ngo)
 */
const getAvailableDonations = async (req, res) => {
    try {
        if (isDev) console.log('[GetAvailableDonations] Called by NGO:', req.user._id);

        // Get NGO profile (may not exist yet — perfectly fine)
        let ngoProfile = null;
        try {
            ngoProfile = await NGOProfile.findOne({ userId: req.user._id }).lean();
        } catch (profileErr) {
            if (isDev) console.error('[GetAvailableDonations] Profile lookup error:', profileErr.message);
        }

        // Base query: posted donations only
        const query = { status: 'posted' };

        // Filter by food type preferences if NGO has them
        if (ngoProfile?.acceptedFoodTypes?.length > 0) {
            query.foodType = { $in: ngoProfile.acceptedFoodTypes };
        }

        if (isDev) console.log('[GetAvailableDonations] Query:', JSON.stringify(query));

        let donations;
        const hasGeoCoords = ngoProfile?.geoLocation?.coordinates?.[0] !== 0 &&
            ngoProfile?.geoLocation?.coordinates?.[1] !== 0 &&
            ngoProfile?.geoLocation?.coordinates?.length === 2;

        if (hasGeoCoords) {
            try {
                const radiusMeters = (ngoProfile.serviceRadiusKm || 50) * 1000;
                donations = await Donation.aggregate([
                    {
                        $geoNear: {
                            near: ngoProfile.geoLocation,
                            distanceField: 'distanceMeters',
                            maxDistance: radiusMeters,
                            spherical: true,
                            query,
                        },
                    },
                    {
                        $addFields: {
                            distanceKm: { $round: [{ $divide: ['$distanceMeters', 1000] }, 2] },
                            urgencyScore: {
                                $switch: {
                                    branches: [
                                        { case: { $eq: ['$urgencyLevel', 'Red'] }, then: 3 },
                                        { case: { $eq: ['$urgencyLevel', 'Yellow'] }, then: 2 },
                                        { case: { $eq: ['$urgencyLevel', 'Green'] }, then: 1 }
                                    ],
                                    default: 0
                                }
                            }
                        }
                    },
                    { $sort: { urgencyScore: -1, distanceKm: 1 } },
                    { $limit: 50 },
                ]);

                // Populate donor info since aggregate doesn't do it automatically
                await Donation.populate(donations, { path: 'donor', select: 'name email' });
                if (isDev) console.log(`[GetAvailableDonations] Geo query: ${donations.length} results`);
            } catch (geoErr) {
                if (isDev) console.error('[GetAvailableDonations] Geo failed, falling back:', geoErr.message);
                donations = null; // Force fallback
            }
        }

        if (!donations) {
            donations = await Donation.aggregate([
                { $match: query },
                {
                    $addFields: {
                        urgencyScore: {
                            $switch: {
                                branches: [
                                    { case: { $eq: ['$urgencyLevel', 'Red'] }, then: 3 },
                                    { case: { $eq: ['$urgencyLevel', 'Yellow'] }, then: 2 },
                                    { case: { $eq: ['$urgencyLevel', 'Green'] }, then: 1 }
                                ],
                                default: 0
                            }
                        }
                    }
                },
                { $sort: { urgencyScore: -1, createdAt: -1 } },
                { $limit: 50 }
            ]);
            await Donation.populate(donations, { path: 'donor', select: 'name email' });
            if (isDev) console.log(`[GetAvailableDonations] Simple query: ${donations.length} results`);
        }

        // Add dynamic hoursRemaining client property
        const now = Date.now();
        const enrichedDonations = donations.map((d) => {
            const hRem = (new Date(d.safeUntil).getTime() - now) / (1000 * 60 * 60);
            return {
                ...d,
                hoursRemaining: parseFloat(hRem.toFixed(1))
            };
        });

        res.status(200).json({
            success: true,
            count: enrichedDonations.length,
            donations: enrichedDonations,
        });
    } catch (error) {
        console.error('[GetAvailableDonations] ❌ Error:', error.message);
        if (isDev) console.error(error.stack);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching available donations',
        });
    }
};

/**
 * @desc    Accept a donation (Full or Partial)
 * @route   POST /api/donations/:donationId/accept
 * @access  Private (ngo)
 */
const acceptDonation = async (req, res) => {
    // Haversine distance calculator
    const getDistanceKm = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // km
        const dLat = ((lat2 - lat1) * Math.PI) / 180;
        const dLon = ((lon2 - lon1) * Math.PI) / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
    };

    let session;
    let useTx = true;
    try {
        session = await mongoose.startSession();
        session.startTransaction();
    } catch (e) {
        if (isDev) console.log('[AcceptDonation] ⚠️ MongoDB Transactions unsupported. Running standard execution.');
        useTx = false;
        if (session) {
            await session.endSession();
            session = null;
        }
    }

    const opts = useTx ? { session } : {};

    try {
        const { donationId } = req.params;
        const { acceptedQuantityKg } = req.body;
        const ngoId = req.user._id;

        // 1. Find NGO Profile
        const ngoProfile = await NGOProfile.findOne({ userId: ngoId }).session(opts.session);
        if (!ngoProfile) {
            throw { status: 404, message: 'NGO Profile not found. Please complete Capacity Settings first.' };
        }

        // 2. Find Donation with exclusive lock (if using transactions)
        const donation = await Donation.findById(donationId).session(opts.session);
        if (!donation) {
            throw { status: 404, message: 'Donation not found.' };
        }

        // Check if posted or accepted (not collected/delivered)
        if (!['posted', 'accepted'].includes(donation.status)) {
            throw { status: 400, message: `Cannot accept donation. Status is currently '${donation.status}'.` };
        }

        // 3. Validation: Food Types
        if (ngoProfile.acceptedFoodTypes?.length > 0 && !ngoProfile.acceptedFoodTypes.includes(donation.foodType)) {
            throw { status: 403, message: `Incompatible food. You only accept: ${ngoProfile.acceptedFoodTypes.join(', ')}.` };
        }

        // 4. Validation: Geographic Range
        if (
            ngoProfile.geoLocation?.coordinates?.length === 2 &&
            donation.pickupLocation?.coordinates?.length === 2
        ) {
            const distKm = getDistanceKm(
                ngoProfile.geoLocation.coordinates[1],
                ngoProfile.geoLocation.coordinates[0],
                donation.pickupLocation.coordinates[1],
                donation.pickupLocation.coordinates[0]
            );

            if (distKm > (ngoProfile.serviceRadiusKm || 50)) {
                throw { status: 403, message: `Donation is ${distKm.toFixed(1)}km away. Exceeds your service radius of ${ngoProfile.serviceRadiusKm}km.` };
            }
        }

        // 5. Calculate availability in donation
        const allocatedSoFar = donation.splitAllocations?.reduce((sum, a) => sum + (a.allocatedKg || 0), 0) || 0;
        const donationRemaining = donation.quantityKg - allocatedSoFar;

        if (donationRemaining <= 0) {
            throw { status: 400, message: 'Donation is already fully allocated to other NGOs.' };
        }

        // 6. Validation: NGO Capacity
        const ngoAvailableCapacity = (ngoProfile.maxCapacityKg || 0) - (ngoProfile.currentLoadKg || 0);
        if (ngoAvailableCapacity <= 0) {
            throw { status: 400, message: 'You have reached your maximum capacity.' };
        }

        // 7. Calculate Accepted Quantity
        let requestQty = acceptedQuantityKg !== undefined ? Number(acceptedQuantityKg) : donationRemaining;

        if (isNaN(requestQty) || requestQty <= 0) {
            throw { status: 400, message: 'Invalid accepted quantity.' };
        }

        if (requestQty > ngoAvailableCapacity) {
            throw { status: 400, message: `Accepted quantity (${requestQty}kg) exceeds your available capacity (${ngoAvailableCapacity}kg).` };
        }

        if (requestQty > donationRemaining * 1.001) {
            throw { status: 400, message: `Requested ${requestQty}kg, but only ${donationRemaining}kg is available.` };
        }

        // Take whichever is smaller (caps edge-case where they ask for 50 but 40 is left)
        const finalAcceptQty = Math.min(requestQty, donationRemaining);

        // 8. Update or Create DonationRequest
        let requestObj = await DonationRequest.findOne({ donationId, ngoId }).session(opts.session);
        if (!requestObj) {
            requestObj = new DonationRequest({
                donationId,
                ngoId,
                requestedQuantityKg: finalAcceptQty,
                acceptedQuantityKg: finalAcceptQty,
                status: finalAcceptQty < donation.quantityKg ? 'partial' : 'accepted',
            });
        } else {
            requestObj.acceptedQuantityKg = finalAcceptQty;
            requestObj.status = finalAcceptQty < donation.quantityKg ? 'partial' : 'accepted';
        }
        await requestObj.save(opts);

        // 9. Update Split Allocations in Donation
        let allocIndex = donation.splitAllocations.findIndex((a) => a.ngo.toString() === ngoId.toString());
        if (allocIndex === -1) {
            donation.splitAllocations.push({
                ngo: ngoId,
                allocatedKg: finalAcceptQty,
                status: 'accepted',
            });
            if (!donation.assignedNGOs.includes(ngoId)) {
                donation.assignedNGOs.push(ngoId);
            }
        } else {
            donation.splitAllocations[allocIndex].allocatedKg = finalAcceptQty;
            donation.splitAllocations[allocIndex].status = 'accepted';
        }

        donation.status = 'accepted';
        await donation.save(opts);

        // 10. Increase NGO Current Load (decreasing available capacity)
        ngoProfile.currentLoadKg = parseFloat(((ngoProfile.currentLoadKg || 0) + finalAcceptQty).toFixed(2));
        await ngoProfile.save(opts);

        if (useTx) {
            await session.commitTransaction();
            session.endSession();
        }

        res.status(200).json({
            success: true,
            message: `Successfully accepted ${finalAcceptQty}kg of donation.`,
            donation,
            allocatedKg: finalAcceptQty,
            remainingKg: parseFloat((donationRemaining - finalAcceptQty).toFixed(2)),
        });
    } catch (error) {
        if (useTx && session) {
            await session.abortTransaction();
            session.endSession();
        }

        if (isDev) console.error('[AcceptDonation] ❌ Failed:', error.message || error);

        // Handling our custom thrown errors
        if (error.status) {
            return res.status(error.status).json({ success: false, message: error.message });
        }

        res.status(500).json({ success: false, message: 'Server error while accepting donation.' });
    }
};

/**
 * @desc    Update donation status (advance lifecycle)
 * @route   PATCH /api/donations/:donationId/status
 * @access  Private (ngo)
 *
 * Valid transitions:
 *   accepted → pickup_en_route
 *   pickup_en_route → collected
 *   collected → delivered
 */
const updateDonationStatus = async (req, res) => {
    try {
        const { donationId } = req.params;
        const { status } = req.body;
        const ngoId = req.user._id;

        // 1. Validate the target status
        const ALLOWED_TRANSITIONS = {
            accepted: 'pickup_en_route',
            pickup_en_route: 'collected',
            collected: 'delivered',
        };

        // 2. Find the donation
        const donation = await Donation.findById(donationId);
        if (!donation) {
            return res.status(404).json({ success: false, message: 'Donation not found.' });
        }

        // 3. Verify NGO is assigned to this donation
        const isAssigned = donation.assignedNGOs.some(
            (id) => id.toString() === ngoId.toString()
        );
        if (!isAssigned) {
            return res.status(403).json({
                success: false,
                message: 'You are not assigned to this donation.',
            });
        }

        // 4. Validate the transition
        const expectedNext = ALLOWED_TRANSITIONS[donation.status];
        if (!expectedNext) {
            return res.status(400).json({
                success: false,
                message: `Donation with status '${donation.status}' cannot be advanced further.`,
            });
        }

        if (status !== expectedNext) {
            return res.status(400).json({
                success: false,
                message: `Invalid transition. Current status is '${donation.status}'. Next valid status is '${expectedNext}'.`,
            });
        }

        // 5. Update donation status
        donation.status = status;

        // Also update the split allocation status for this NGO
        const allocIndex = donation.splitAllocations.findIndex(
            (a) => a.ngo.toString() === ngoId.toString()
        );
        if (allocIndex !== -1) {
            donation.splitAllocations[allocIndex].status = status === 'pickup_en_route' ? 'accepted' : status;
        }

        await donation.save();

        // 6. Update DonationRequest status
        await DonationRequest.findOneAndUpdate(
            { donationId, ngoId },
            { status: status === 'delivered' ? 'accepted' : 'accepted' }
        );

        // 7. If delivered, free up NGO capacity
        if (status === 'delivered') {
            const ngoProfile = await NGOProfile.findOne({ userId: ngoId });
            if (ngoProfile && allocIndex !== -1) {
                const deliveredKg = donation.splitAllocations[allocIndex].allocatedKg || 0;
                ngoProfile.currentLoadKg = Math.max(0, (ngoProfile.currentLoadKg || 0) - deliveredKg);
                await ngoProfile.save();

                if (isDev) {
                    console.log(`[UpdateStatus] ♻️ Freed ${deliveredKg}kg capacity for NGO ${ngoId}`);
                }
            }
        }

        if (isDev) {
            console.log(`[UpdateStatus] ✅ Donation ${donationId}: ${donation.status} → ${status}`);
        }

        res.status(200).json({
            success: true,
            message: `Donation status updated to '${status}'.`,
            donation,
        });
    } catch (error) {
        console.error('[UpdateDonationStatus] ❌ Error:', error.message);
        if (isDev) console.error(error.stack);
        res.status(500).json({
            success: false,
            message: 'Server error while updating donation status.',
        });
    }
};

/**
 * @desc    Get donations accepted by the logged-in NGO
 * @route   GET /api/donations/accepted
 * @access  Private (ngo)
 */
const getAcceptedDonations = async (req, res) => {
    try {
        const ngoId = req.user._id;

        // Find all donations where this NGO is in assignedNGOs
        const donations = await Donation.find({
            assignedNGOs: ngoId,
            status: { $in: ['accepted', 'pickup_en_route', 'collected', 'delivered'] },
        })
            .populate('donor', 'name email')
            .sort({ updatedAt: -1 })
            .lean();

        // Enrich with this NGO's allocation info
        const enriched = donations.map((d) => {
            const myAllocation = d.splitAllocations?.find(
                (a) => a.ngo.toString() === ngoId.toString()
            );
            return {
                ...d,
                myAllocatedKg: myAllocation?.allocatedKg || 0,
                myAllocationStatus: myAllocation?.status || 'unknown',
            };
        });

        if (isDev) {
            console.log(`[GetAcceptedDonations] Found ${enriched.length} donations for NGO: ${ngoId}`);
        }

        res.status(200).json({
            success: true,
            count: enriched.length,
            donations: enriched,
        });
    } catch (error) {
        console.error('[GetAcceptedDonations] ❌ Error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching accepted donations.',
        });
    }
};

module.exports = {
    createDonation,
    sendDonationRequest,
    getMyDonations,
    getAvailableDonations,
    acceptDonation,
    updateDonationStatus,
    getAcceptedDonations,
};

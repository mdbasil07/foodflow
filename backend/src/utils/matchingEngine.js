const NGOProfile = require('../models/NGOProfile');
const { getAvailableCapacity } = require('./splitAllocation');

const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;

// ─── Scoring Weights ───
const WEIGHTS = {
    distance: 0.35,    // Closer is better
    capacity: 0.25,    // More capacity is better
    foodMatch: 0.20,   // Food type compatibility
    urgency: 0.20,     // Urgency bonus (high urgency → prefer nearby NGOs more)
};

/**
 * Calculate suitability score for an NGO relative to a donation.
 *
 * @param {Object} ngo - NGO profile data with distanceKm, availableCapacity, acceptedFoodTypes
 * @param {Object} donation - Donation document
 * @returns {number} Score between 0-100
 */
const calculateSuitabilityScore = (ngo, donation) => {
    // Distance score: 100 at 0km, 0 at 50km+
    const maxDistKm = 50;
    const distKm = ngo.distanceKm != null ? ngo.distanceKm : maxDistKm;
    const distanceScore = Math.max(0, 100 * (1 - distKm / maxDistKm));

    // Capacity score: how much of the donation this NGO can handle
    const capacityRatio = Math.min(1, (ngo.availableCapacity || 0) / (donation.quantityKg || 1));
    const capacityScore = capacityRatio * 100;

    // Food compatibility score
    let foodScore = 50; // Default: no preference = neutral
    if (ngo.acceptedFoodTypes && ngo.acceptedFoodTypes.length > 0) {
        foodScore = ngo.acceptedFoodTypes.includes(donation.foodType) ? 100 : 0;
    } else {
        foodScore = 80; // Accepts everything → good but not perfect match
    }

    // Urgency weight: Red donations get heavier distance weighting
    let urgencyBonus = 0;
    if (donation.urgencyLevel === 'Red') {
        urgencyBonus = distanceScore * 0.5; // Extra boost for nearby NGOs on urgent donations
    } else if (donation.urgencyLevel === 'Yellow') {
        urgencyBonus = distanceScore * 0.25;
    }

    const finalScore = parseFloat((
        WEIGHTS.distance * distanceScore +
        WEIGHTS.capacity * capacityScore +
        WEIGHTS.foodMatch * foodScore +
        WEIGHTS.urgency * urgencyBonus
    ).toFixed(2));

    if (isDev) {
        console.log(`  [Score] NGO:${String(ngo.ngoId || ngo.userId).slice(-6)} | dist:${distanceScore.toFixed(0)} cap:${capacityScore.toFixed(0)} food:${foodScore.toFixed(0)} urg:${urgencyBonus.toFixed(0)} → ${finalScore}`);
    }

    return finalScore;
};

/**
 * NGO Matching Engine
 *
 * Finds and ranks NGOs that can accept the given donation,
 * filtered by food type compatibility, capacity, operating hours,
 * and proximity (geospatial). Returns scored & sorted results.
 *
 * @param {Object} donation - The donation document (with pickupLocation)
 * @param {Object} [options]
 * @param {number} [options.maxDistanceKm=50]
 * @param {number} [options.limit=10]
 * @returns {Promise<Array<{ngoId, distanceKm, availableCapacity, suitabilityScore}>>}
 */
const findMatchingNGOs = async (donation, options = {}) => {
    const { maxDistanceKm = 50, limit = 10 } = options;

    if (
        !donation.pickupLocation ||
        !donation.pickupLocation.coordinates ||
        donation.pickupLocation.coordinates.length !== 2
    ) {
        if (isDev) console.log('[MatchingEngine] ⚠️ No valid pickup coordinates, skipping geo query');
        return [];
    }

    const [lng, lat] = donation.pickupLocation.coordinates;

    if (isDev) {
        console.log(`[MatchingEngine] 🔍 Searching NGOs within ${maxDistanceKm}km of [${lng}, ${lat}]`);
    }

    const query = { acceptingNow: true };

    if (donation.foodType) {
        query.$or = [
            { acceptedFoodTypes: { $size: 0 } },
            { acceptedFoodTypes: donation.foodType },
        ];
    }

    const pipeline = [
        {
            $geoNear: {
                near: { type: 'Point', coordinates: [lng, lat] },
                distanceField: 'distanceMeters',
                maxDistance: maxDistanceKm * 1000,
                spherical: true,
                query,
            },
        },
        {
            $addFields: {
                availableCapacity: {
                    $subtract: [
                        { $ifNull: ['$maxCapacityKg', 0] },
                        { $ifNull: ['$currentLoadKg', 0] },
                    ],
                },
                distanceKm: {
                    $round: [{ $divide: ['$distanceMeters', 1000] }, 2],
                },
            },
        },
        { $match: { availableCapacity: { $gte: 0.1 } } },
        { $limit: limit * 2 }, // Fetch extra for scoring
        {
            $project: {
                ngoId: '$userId',
                distanceKm: 1,
                availableCapacity: 1,
                maxCapacityKg: 1,
                currentLoadKg: 1,
                acceptedFoodTypes: 1,
                operatingHours: 1,
                serviceRadiusKm: 1,
            },
        },
    ];

    try {
        let results = await NGOProfile.aggregate(pipeline);

        if (isDev) {
            console.log(`[MatchingEngine] 📊 Geo query returned ${results.length} candidate(s). Scoring...`);
        }

        // Score and sort by suitability
        results = results.map((ngo) => ({
            ...ngo,
            suitabilityScore: calculateSuitabilityScore(ngo, donation),
        }));

        results.sort((a, b) => b.suitabilityScore - a.suitabilityScore);

        return results.slice(0, limit);
    } catch (error) {
        console.error('[MatchingEngine] ❌ Aggregation error:', error.message);
        if (isDev) console.error(error.stack);
        return [];
    }
};

/**
 * Simple fallback matcher (no geo) — returns all accepting NGOs with capacity.
 */
const findMatchingNGOsFallback = async (donation, limit = 10) => {
    if (isDev) console.log('[MatchingEngine] 🔄 Running fallback (non-geo) matcher');

    const query = { acceptingNow: true };

    if (donation.foodType) {
        query.$or = [
            { acceptedFoodTypes: { $size: 0 } },
            { acceptedFoodTypes: donation.foodType },
        ];
    }

    try {
        const profiles = await NGOProfile.find(query)
            .sort({ maxCapacityKg: -1 })
            .limit(limit)
            .lean();

        let results = profiles
            .map((profile) => ({
                ngoId: profile.userId,
                availableCapacity: getAvailableCapacity(profile),
                maxCapacityKg: profile.maxCapacityKg,
                currentLoadKg: profile.currentLoadKg,
                acceptedFoodTypes: profile.acceptedFoodTypes,
                distanceKm: null,
            }))
            .filter((ngo) => ngo.availableCapacity >= 0.1);

        // Score without distance
        results = results.map((ngo) => ({
            ...ngo,
            suitabilityScore: calculateSuitabilityScore(ngo, donation),
        }));

        results.sort((a, b) => b.suitabilityScore - a.suitabilityScore);

        if (isDev) {
            console.log(`[MatchingEngine] 🔄 Fallback returned ${results.length} NGO(s)`);
        }

        return results;
    } catch (error) {
        console.error('[MatchingEngine] ❌ Fallback error:', error.message);
        return [];
    }
};

module.exports = { findMatchingNGOs, findMatchingNGOsFallback };

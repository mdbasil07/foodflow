const NGOProfile = require('../models/NGOProfile');

/**
 * @desc    Get the logged-in NGO's profile
 * @route   GET /api/ngo/profile
 * @access  Private (ngo)
 */
const getProfile = async (req, res) => {
    try {
        const profile = await NGOProfile.findOne({ userId: req.user._id }).lean();

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'NGO profile not found. Please create your settings.',
            });
        }

        res.status(200).json({
            success: true,
            profile,
        });
    } catch (error) {
        console.error('[GetProfile] Error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching profile',
        });
    }
};

/**
 * @desc    Create or update the logged-in NGO's profile
 * @route   PUT /api/ngo/profile
 * @access  Private (ngo)
 */
const updateProfile = async (req, res) => {
    try {
        const {
            acceptingNow,
            maxCapacityKg,
            mealsNeededToday,
            acceptedFoodTypes,
            serviceRadiusKm,
            operatingHours,
            geoLocation,
        } = req.body;

        const updateData = {};

        if (acceptingNow !== undefined) updateData.acceptingNow = acceptingNow;

        if (maxCapacityKg !== undefined) {
            if (maxCapacityKg < 0) return res.status(400).json({ success: false, message: 'maxCapacityKg cannot be negative.' });
            updateData.maxCapacityKg = maxCapacityKg;
        }

        if (mealsNeededToday !== undefined) {
            if (mealsNeededToday < 0) return res.status(400).json({ success: false, message: 'mealsNeededToday cannot be negative.' });
            updateData.mealsNeededToday = mealsNeededToday;
        }

        if (acceptedFoodTypes !== undefined) {
            if (!Array.isArray(acceptedFoodTypes) || acceptedFoodTypes.length === 0) {
                return res.status(400).json({ success: false, message: 'acceptedFoodTypes must be a non-empty array of strings.' });
            }
            updateData.acceptedFoodTypes = acceptedFoodTypes;
        }

        if (serviceRadiusKm !== undefined) {
            if (serviceRadiusKm < 1) return res.status(400).json({ success: false, message: 'serviceRadiusKm must be at least 1km.' });
            updateData.serviceRadiusKm = serviceRadiusKm;
        }

        if (operatingHours !== undefined) {
            if (!operatingHours.startTime || !operatingHours.endTime) {
                return res.status(400).json({ success: false, message: 'operatingHours must include startTime and endTime.' });
            }
            const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
            if (!timeRegex.test(operatingHours.startTime) || !timeRegex.test(operatingHours.endTime)) {
                return res.status(400).json({ success: false, message: 'Operating times must be in HH:MM format.' });
            }
            updateData.operatingHours = operatingHours;
        }

        if (geoLocation !== undefined) {
            if (!geoLocation.coordinates || !Array.isArray(geoLocation.coordinates) || geoLocation.coordinates.length !== 2) {
                return res.status(400).json({ success: false, message: 'geoLocation.coordinates must be [longitude, latitude].' });
            }
            const [lng, lat] = geoLocation.coordinates;
            if (typeof lng !== 'number' || typeof lat !== 'number' || lng < -180 || lng > 180 || lat < -90 || lat > 90) {
                return res.status(400).json({ success: false, message: 'Coordinates out of range. Longitude: -180 to 180, Latitude: -90 to 90.' });
            }
            updateData.geoLocation = { type: 'Point', coordinates: [lng, lat] };
        }

        const profile = await NGOProfile.findOneAndUpdate(
            { userId: req.user._id },
            { $set: updateData },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        );

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            profile,
        });
    } catch (error) {
        console.error('[UpdateProfile] Error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while updating profile. Please check validation constraints.',
        });
    }
};

/**
 * @desc    Get incoming donation requests for this NGO
 * @route   GET /api/ngo/requests
 * @access  Private (ngo)
 */
const getIncomingRequests = async (req, res) => {
    try {
        const DonationRequest = require('../models/DonationRequest');

        const requests = await DonationRequest.find({ ngoId: req.user._id })
            .populate('donationId', 'foodType quantityKg latestPickupTime urgencyLevel status')
            .sort({ createdAt: -1 })
            .lean();

        res.status(200).json({
            success: true,
            count: requests.length,
            requests,
        });
    } catch (error) {
        console.error('[GetIncomingRequests] Error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching requests',
        });
    }
};

module.exports = { getProfile, updateProfile, getIncomingRequests };

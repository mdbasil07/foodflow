const mongoose = require('mongoose');

const ngoProfileSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User reference is required'],
            unique: true,
            index: true,
        },
        acceptingNow: {
            type: Boolean,
            default: true,
        },
        maxCapacityKg: {
            type: Number,
            required: [true, 'Maximum capacity is required'],
            min: [0, 'Capacity cannot be negative'],
        },
        mealsNeededToday: {
            type: Number,
            default: 0,
            min: [0, 'Meals needed cannot be negative'],
        },
        acceptedFoodTypes: {
            type: [String],
            default: [],
            validate: {
                validator: function (arr) {
                    return arr.every((item) => typeof item === 'string' && item.trim().length > 0);
                },
                message: 'Each food type must be a non-empty string',
            },
        },
        serviceRadiusKm: {
            type: Number,
            default: 10,
            min: [0, 'Service radius cannot be negative'],
        },
        operatingHours: {
            startTime: {
                type: String,
                default: '08:00',
                match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be in HH:MM format'],
            },
            endTime: {
                type: String,
                default: '20:00',
                match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'End time must be in HH:MM format'],
            },
        },
        currentLoadKg: {
            type: Number,
            default: 0,
            min: [0, 'Current load cannot be negative'],
        },
        geoLocation: {
            type: {
                type: String,
                enum: ['Point'],
                default: 'Point',
            },
            coordinates: {
                type: [Number], // [longitude, latitude]
                default: [0, 0],
                validate: {
                    validator: function (coords) {
                        if (!Array.isArray(coords) || coords.length !== 2) return false;
                        const [lng, lat] = coords;
                        return lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
                    },
                    message: 'Coordinates must be [longitude, latitude] with valid ranges',
                },
            },
        },
    },
    {
        timestamps: true,
    }
);

// 2dsphere index for geospatial queries (nearby NGO lookups)
ngoProfileSchema.index({ geoLocation: '2dsphere' });

const NGOProfile = mongoose.model('NGOProfile', ngoProfileSchema);

module.exports = NGOProfile;

const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
    {
        donor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Donor reference is required'],
            index: true,
        },
        foodType: {
            type: String,
            required: [true, 'Food type is required'],
            enum: {
                values: [
                    'cooked_meal',
                    'raw_vegetables',
                    'raw_fruits',
                    'packaged_food',
                    'dairy',
                    'bakery',
                    'beverages',
                    'grains',
                    'canned_food',
                    'other',
                ],
                message: '{VALUE} is not a valid food type',
            },
        },
        category: {
            type: String,
            trim: true,
            default: 'General',
        },
        quantityKg: {
            type: Number,
            required: [true, 'Quantity is required'],
            min: [0.1, 'Quantity must be at least 0.1 kg'],
        },
        cookedAt: {
            type: Date,
            default: null,
        },
        packagingType: {
            type: String,
            trim: true,
            default: 'Standard',
        },
        pickupLocation: {
            type: {
                type: String,
                enum: ['Point'],
                default: 'Point',
            },
            coordinates: {
                type: [Number], // [longitude, latitude]
                required: [true, 'Pickup coordinates are required'],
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
        latestPickupTime: {
            type: Date,
            required: [true, 'Latest pickup time is required'],
        },
        temperatureCondition: {
            type: String,
            enum: {
                values: ['ambient', 'chilled', 'frozen', 'hot'],
                message: '{VALUE} is not a valid temperature condition',
            },
            default: 'ambient',
        },
        spoilageRisk: {
            type: String,
            enum: {
                values: ['Low', 'Medium', 'High'],
                message: '{VALUE} is not a valid spoilage risk level',
            },
            default: 'Low',
        },
        safeUntil: {
            type: Date,
            required: [true, 'Safe until time is required'],
        },
        urgencyLevel: {
            type: String,
            enum: {
                values: ['Green', 'Yellow', 'Red'],
                message: '{VALUE} is not a valid urgency level',
            },
            default: 'Green',
        },
        status: {
            type: String,
            enum: {
                values: ['posted', 'accepted', 'pickup_en_route', 'collected', 'delivered'],
                message: '{VALUE} is not a valid donation status',
            },
            default: 'posted',
            index: true,
        },
        assignedNGOs: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        splitAllocations: [
            {
                ngo: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'User',
                },
                allocatedKg: {
                    type: Number,
                    min: [0, 'Allocated quantity cannot be negative'],
                },
                status: {
                    type: String,
                    enum: ['pending', 'accepted', 'collected', 'delivered'],
                    default: 'pending',
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

// 2dsphere index for geospatial queries (nearby donation lookups)
donationSchema.index({ pickupLocation: '2dsphere' });

// Compound index for common queries
donationSchema.index({ status: 1, urgencyLevel: 1 });
donationSchema.index({ donor: 1, status: 1 });

const Donation = mongoose.model('Donation', donationSchema);

module.exports = Donation;

const mongoose = require('mongoose');

const donationRequestSchema = new mongoose.Schema(
    {
        donationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Donation',
            required: [true, 'Donation reference is required'],
            index: true,
        },
        ngoId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'NGO reference is required'],
            index: true,
        },
        requestedQuantityKg: {
            type: Number,
            required: [true, 'Requested quantity is required'],
            min: [0.1, 'Requested quantity must be at least 0.1 kg'],
        },
        acceptedQuantityKg: {
            type: Number,
            default: 0,
            min: [0, 'Accepted quantity cannot be negative'],
        },
        status: {
            type: String,
            enum: {
                values: ['pending', 'accepted', 'partial', 'declined'],
                message: '{VALUE} is not a valid request status',
            },
            default: 'pending',
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

// Prevent duplicate requests from the same NGO on the same donation
donationRequestSchema.index({ donationId: 1, ngoId: 1 }, { unique: true });

const DonationRequest = mongoose.model('DonationRequest', donationRequestSchema);

module.exports = DonationRequest;

/**
 * ═══════════════════════════════════════════════════════════════════
 *  FoodFlow — Production-Grade Bulk Seeder
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Seeds the database with realistic test data:
 *    • 10  Donor users
 *    • 50  NGO users + NGOProfiles
 *    • 300 Donations  (with spoilage engine)
 *    • 200 DonationRequests (respecting capacity)
 *
 *  Usage:
 *    npm run seed              — seed (additive)
 *    npm run seed -- --clear   — wipe collections first, then seed
 *
 * ═══════════════════════════════════════════════════════════════════
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// ─── Models ───
const User = require('../models/User');
const NGOProfile = require('../models/NGOProfile');
const Donation = require('../models/Donation');
const DonationRequest = require('../models/DonationRequest');

// ─── Spoilage Engine ───
const { assessSpoilage } = require('../utils/spoilageEngine');

// ─── Config ───
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/foodflow';
const CLEAR_FLAG = process.argv.includes('--clear');

// ─── Chennai center coordinates ───
const CHENNAI = { lat: 13.0827, lng: 80.2707 };

// ─── Valid enums (mirror model definitions) ───
const FOOD_TYPES = [
    'cooked_meal', 'raw_vegetables', 'raw_fruits', 'packaged_food',
    'dairy', 'bakery', 'beverages', 'grains', 'canned_food', 'other',
];
const TEMP_CONDITIONS = ['ambient', 'chilled', 'frozen', 'hot'];
const PACKAGING_TYPES = ['Standard', 'Insulated', 'Sealed', 'Open Container', 'Wrapped'];
const CATEGORIES = ['General', 'Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Emergency'];

// ─── NGO Organization name parts ───
const NGO_PREFIXES = [
    'Hope', 'Care', 'Share', 'Feed', 'Nurture', 'Serve', 'Unite', 'Help', 'Kindness',
    'Grace', 'Peace', 'Joy', 'Love', 'Rise', 'Bright', 'New', 'Open', 'Green', 'Fresh', 'Safe',
];
const NGO_SUFFIXES = [
    'Foundation', 'Trust', 'Mission', 'Network', 'Society', 'Alliance', 'Circle',
    'Initiative', 'Collective', 'Hub', 'Bridge', 'Shelter', 'House', 'Center', 'Community',
];

// ─── Donor name parts ───
const DONOR_FIRST = ['Raj', 'Priya', 'Arun', 'Deepa', 'Karthik', 'Lakshmi', 'Sanjay', 'Meera', 'Vikram', 'Anita'];
const DONOR_LAST = ['Sharma', 'Kumar', 'Iyer', 'Reddy', 'Naidu', 'Pillai', 'Menon', 'Rao', 'Singh', 'Gupta'];

// ═══════════════════════════════════════════════════════════════════
//  Utility Functions
// ═══════════════════════════════════════════════════════════════════

/** Random integer between min (inclusive) and max (inclusive) */
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/** Random float between min and max, rounded to decimals */
const randFloat = (min, max, decimals = 2) =>
    parseFloat((Math.random() * (max - min) + min).toFixed(decimals));

/** Pick random element from array */
const randPick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/** Pick N random unique elements from array */
const randPickN = (arr, n) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(n, arr.length));
};

/**
 * Generate random coordinates within ~radiusKm of a center point.
 * Returns [longitude, latitude] (GeoJSON order).
 */
const randCoordsNear = (center, radiusKm) => {
    // 1 degree of lat ≈ 111km
    const latOffset = (Math.random() - 0.5) * 2 * (radiusKm / 111);
    const lngOffset = (Math.random() - 0.5) * 2 * (radiusKm / (111 * Math.cos((center.lat * Math.PI) / 180)));
    return [
        parseFloat((center.lng + lngOffset).toFixed(6)),
        parseFloat((center.lat + latOffset).toFixed(6)),
    ];
};

/** Generate a random HH:MM time string */
const randTime = (minHour = 6, maxHour = 22) => {
    const h = randInt(minHour, maxHour);
    const m = randPick([0, 15, 30, 45]);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

/** Create a random past Date within the last N hours */
const pastDate = (maxHoursAgo) => {
    const ms = randInt(1, maxHoursAgo * 60) * 60 * 1000;
    return new Date(Date.now() - ms);
};

/** Create a random future Date within the next N hours */
const futureDate = (maxHoursAhead) => {
    const ms = randInt(1, maxHoursAhead * 60) * 60 * 1000;
    return new Date(Date.now() + ms);
};

// ═══════════════════════════════════════════════════════════════════
//  Seed Functions
// ═══════════════════════════════════════════════════════════════════

async function seedDonors(count = 10) {
    console.log(`\n🌱 Seeding ${count} Donor users...`);
    const donors = [];

    for (let i = 0; i < count; i++) {
        const first = DONOR_FIRST[i % DONOR_FIRST.length];
        const last = DONOR_LAST[i % DONOR_LAST.length];
        const user = await User.create({
            name: `${first} ${last}`,
            email: `donor${i + 1}@foodflowtest.com`,
            password: 'Test@1234',
            role: 'donor',
        });
        donors.push(user);
        if ((i + 1) % 5 === 0) console.log(`  ✅ ${i + 1}/${count} donors created`);
    }

    console.log(`  🎉 All ${donors.length} donors created`);
    return donors;
}

async function seedNGOs(count = 50) {
    console.log(`\n🏢 Seeding ${count} NGO users + profiles...`);
    const ngoUsers = [];
    const ngoProfiles = [];

    for (let i = 0; i < count; i++) {
        const name = `${randPick(NGO_PREFIXES)} ${randPick(NGO_SUFFIXES)}`;

        // Create user
        const user = await User.create({
            name,
            email: `ngo${i + 1}@foodflowtest.com`,
            password: 'Test@1234',
            role: 'ngo',
        });

        // Create profile
        const maxCap = randInt(50, 500);
        const currentLoad = randFloat(0, maxCap * 0.4); // 0–40% loaded
        const coords = randCoordsNear(CHENNAI, randFloat(5, 50));
        const numFoodTypes = randInt(0, 6); // 0 means accepts all

        const profile = await NGOProfile.create({
            userId: user._id,
            acceptingNow: Math.random() > 0.15, // 85% accepting
            maxCapacityKg: maxCap,
            currentLoadKg: currentLoad,
            mealsNeededToday: randInt(20, 500),
            acceptedFoodTypes: numFoodTypes === 0 ? [] : randPickN(FOOD_TYPES, numFoodTypes),
            serviceRadiusKm: randInt(5, 50),
            operatingHours: {
                startTime: randTime(5, 10),
                endTime: randTime(17, 23),
            },
            geoLocation: {
                type: 'Point',
                coordinates: coords,
            },
        });

        ngoUsers.push(user);
        ngoProfiles.push(profile);

        if ((i + 1) % 10 === 0) {
            console.log(`  ✅ ${i + 1}/${count} NGOs created (cap: ${maxCap}kg, load: ${currentLoad}kg)`);
        }
    }

    console.log(`  🎉 All ${ngoUsers.length} NGOs + profiles created`);
    return { ngoUsers, ngoProfiles };
}

async function seedDonations(donors, count = 300) {
    console.log(`\n📦 Seeding ${count} Donations (with spoilage engine)...`);
    const donations = [];

    for (let i = 0; i < count; i++) {
        const donor = randPick(donors);
        const foodType = randPick(FOOD_TYPES);
        const quantityKg = randFloat(10, 300, 1);
        const temperatureCondition = randPick(TEMP_CONDITIONS);
        const coords = randCoordsNear(CHENNAI, randFloat(2, 40));

        // cookedAt: only for cooked_meal/bakery, within last 6 hours
        const cookedAt = ['cooked_meal', 'bakery', 'dairy'].includes(foodType)
            ? pastDate(6)
            : null;

        // latestPickupTime: 2–24 hours from now
        const latestPickupTime = futureDate(randInt(2, 24));

        // Run spoilage engine
        const spoilageResult = assessSpoilage({
            foodType,
            cookedAt,
            latestPickupTime,
            temperatureCondition,
        });

        // Status distribution: 80% posted, 10% accepted, 5% pickup_en_route, 5% collected
        const statusRoll = Math.random();
        let status;
        if (statusRoll < 0.80) status = 'posted';
        else if (statusRoll < 0.90) status = 'accepted';
        else if (statusRoll < 0.95) status = 'pickup_en_route';
        else status = 'collected';

        const donation = await Donation.create({
            donor: donor._id,
            foodType,
            category: randPick(CATEGORIES),
            quantityKg,
            cookedAt,
            packagingType: randPick(PACKAGING_TYPES),
            pickupLocation: {
                type: 'Point',
                coordinates: coords,
            },
            latestPickupTime,
            temperatureCondition,
            spoilageRisk: spoilageResult.spoilageRisk,
            urgencyLevel: spoilageResult.urgencyLevel,
            safeUntil: spoilageResult.safeUntil,
            status,
            assignedNGOs: [],
            splitAllocations: [],
        });

        donations.push(donation);

        if ((i + 1) % 50 === 0) {
            const posted = donations.filter(d => d.status === 'posted').length;
            console.log(`  ✅ ${i + 1}/${count} donations created (${posted} posted, ${donations.length - posted} other)`);
        }
    }

    // Stats
    const urgencyCounts = { Green: 0, Yellow: 0, Red: 0 };
    donations.forEach(d => urgencyCounts[d.urgencyLevel]++);
    console.log(`  🎉 All ${donations.length} donations created`);
    console.log(`     🟢 Green: ${urgencyCounts.Green}  🟡 Yellow: ${urgencyCounts.Yellow}  🔴 Red: ${urgencyCounts.Red}`);

    return donations;
}

async function seedDonationRequests(donations, ngoUsers, ngoProfiles, count = 200) {
    console.log(`\n📋 Seeding ${count} DonationRequests (capacity-aware)...`);
    const requests = [];
    const usedPairs = new Set(); // "donationId_ngoId" to prevent duplicates

    // Build a capacity tracker: { ngoId: availableKg }
    const capacityTracker = {};
    ngoProfiles.forEach((profile) => {
        capacityTracker[profile.userId.toString()] =
            Math.max(0, (profile.maxCapacityKg || 0) - (profile.currentLoadKg || 0));
    });

    // Only target donations that are posted or accepted (can still receive requests)
    const eligibleDonations = donations.filter(d => ['posted', 'accepted'].includes(d.status));

    // Track remaining quantity per donation
    const donationRemaining = {};
    eligibleDonations.forEach(d => {
        donationRemaining[d._id.toString()] = d.quantityKg;
    });

    let created = 0;
    let attempts = 0;
    const maxAttempts = count * 5; // Safety net

    while (created < count && attempts < maxAttempts) {
        attempts++;

        const donation = randPick(eligibleDonations);
        const ngoUser = randPick(ngoUsers);
        const donId = donation._id.toString();
        const ngoId = ngoUser._id.toString();
        const pairKey = `${donId}_${ngoId}`;

        // Skip if already paired
        if (usedPairs.has(pairKey)) continue;

        // Check remaining donation quantity
        const donRemain = donationRemaining[donId] || 0;
        if (donRemain <= 0) continue;

        // Check NGO available capacity
        const ngoAvail = capacityTracker[ngoId] || 0;
        if (ngoAvail <= 0) continue;

        // Calculate accepted quantity: min of donation remaining, NGO capacity, and random fraction
        const maxAcceptable = Math.min(donRemain, ngoAvail);
        const isPartial = Math.random() > 0.5;
        const acceptedQty = isPartial
            ? parseFloat(randFloat(maxAcceptable * 0.2, maxAcceptable * 0.8, 1))
            : parseFloat(maxAcceptable.toFixed(1));

        if (acceptedQty <= 0) continue;

        // Determine request status
        const statusRoll = Math.random();
        let reqStatus;
        if (statusRoll < 0.50) reqStatus = 'accepted';
        else if (statusRoll < 0.75) reqStatus = 'partial';
        else if (statusRoll < 0.90) reqStatus = 'pending';
        else reqStatus = 'declined';

        try {
            const req = await DonationRequest.create({
                donationId: donation._id,
                ngoId: ngoUser._id,
                requestedQuantityKg: parseFloat(maxAcceptable.toFixed(1)),
                acceptedQuantityKg: reqStatus === 'declined' ? 0 : acceptedQty,
                status: reqStatus,
            });

            requests.push(req);
            usedPairs.add(pairKey);

            // Update trackers only for non-declined requests
            if (reqStatus !== 'declined') {
                donationRemaining[donId] = parseFloat((donRemain - acceptedQty).toFixed(2));
                capacityTracker[ngoId] = parseFloat((ngoAvail - acceptedQty).toFixed(2));

                // Also update the donation's assignedNGOs and splitAllocations
                await Donation.findByIdAndUpdate(donation._id, {
                    $addToSet: { assignedNGOs: ngoUser._id },
                    $push: {
                        splitAllocations: {
                            ngo: ngoUser._id,
                            allocatedKg: acceptedQty,
                            status: reqStatus === 'pending' ? 'pending' : 'accepted',
                        },
                    },
                    status: 'accepted',
                });

                // Update NGO profile currentLoadKg
                await NGOProfile.findOneAndUpdate(
                    { userId: ngoUser._id },
                    { $inc: { currentLoadKg: acceptedQty } }
                );
            }

            created++;

            if (created % 50 === 0) {
                console.log(`  ✅ ${created}/${count} requests created (${attempts} attempts)`);
            }
        } catch (err) {
            // Duplicate key or validation error — skip
            if (err.code === 11000) continue;
            console.error(`  ⚠️ Request creation failed:`, err.message);
        }
    }

    // Stats
    const statusCounts = { pending: 0, accepted: 0, partial: 0, declined: 0 };
    requests.forEach(r => statusCounts[r.status]++);
    console.log(`  🎉 ${requests.length} donation requests created in ${attempts} attempts`);
    console.log(`     📥 Pending: ${statusCounts.pending}  ✅ Accepted: ${statusCounts.accepted}  ✂️ Partial: ${statusCounts.partial}  ❌ Declined: ${statusCounts.declined}`);

    return requests;
}

// ═══════════════════════════════════════════════════════════════════
//  Main Execution
// ═══════════════════════════════════════════════════════════════════

async function main() {
    console.log('═══════════════════════════════════════════════════');
    console.log('  🚀 FoodFlow Bulk Seeder');
    console.log('═══════════════════════════════════════════════════');
    console.log(`  MongoDB URI : ${MONGO_URI}`);
    console.log(`  Clear first : ${CLEAR_FLAG ? 'YES ⚠️' : 'No'}`);
    console.log('═══════════════════════════════════════════════════');

    try {
        await mongoose.connect(MONGO_URI);
        console.log('\n✅ Connected to MongoDB');

        // ─── Clear collections if --clear flag ───
        if (CLEAR_FLAG) {
            console.log('\n🗑️  Clearing existing collections...');
            await DonationRequest.deleteMany({});
            console.log('  ✅ DonationRequests cleared');
            await Donation.deleteMany({});
            console.log('  ✅ Donations cleared');
            await NGOProfile.deleteMany({});
            console.log('  ✅ NGOProfiles cleared');
            await User.deleteMany({});
            console.log('  ✅ Users cleared');
        }

        const startTime = Date.now();

        // ─── Seed in order ───
        const donors = await seedDonors(10);
        const { ngoUsers, ngoProfiles } = await seedNGOs(50);
        const donations = await seedDonations(donors, 300);
        await seedDonationRequests(donations, ngoUsers, ngoProfiles, 200);

        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

        // ─── Final Summary ───
        console.log('\n═══════════════════════════════════════════════════');
        console.log('  📊 SEEDING COMPLETE');
        console.log('═══════════════════════════════════════════════════');
        console.log(`  👤 Users          : ${await User.countDocuments()}`);
        console.log(`  🏢 NGO Profiles   : ${await NGOProfile.countDocuments()}`);
        console.log(`  📦 Donations      : ${await Donation.countDocuments()}`);
        console.log(`  📋 Requests       : ${await DonationRequest.countDocuments()}`);
        console.log(`  ⏱️  Time           : ${elapsed}s`);
        console.log('═══════════════════════════════════════════════════\n');
    } catch (error) {
        console.error('\n❌ Seeder failed:', error.message);
        console.error(error.stack);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 MongoDB connection closed');
    }
}

main();

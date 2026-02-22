/**
 * Spoilage Risk Assessment Engine
 *
 * Analyzes food characteristics to determine spoilage risk and urgency.
 * Runs before donation is saved to auto-populate risk & urgency fields.
 *
 * @param {Object} params
 * @param {string} params.foodType - Type of food being donated
 * @param {Date|null} params.cookedAt - When the food was cooked (null for raw/packaged)
 * @param {Date} params.latestPickupTime - Deadline for pickup
 * @param {string} params.temperatureCondition - Storage condition (ambient/chilled/frozen/hot)
 * @returns {{ spoilageRisk: string, urgencyLevel: string, safeUntil: Date, meta: Object }}
 */

const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;

const assessSpoilage = ({ foodType, cookedAt, latestPickupTime, temperatureCondition }) => {
    const now = new Date();
    const pickupTime = latestPickupTime instanceof Date ? latestPickupTime : new Date(latestPickupTime);

    // ─── Shelf-life baselines (hours) by food type ───
    const shelfLifeMap = {
        cooked_meal: 4,
        raw_vegetables: 48,
        raw_fruits: 72,
        packaged_food: 720,     // 30 days
        dairy: 24,
        bakery: 48,
        beverages: 168,         // 7 days
        grains: 2160,           // 90 days
        canned_food: 8760,      // 365 days
        other: 24,
    };

    // ─── Temperature multipliers ───
    const tempMultiplier = {
        frozen: 4.0,
        chilled: 2.0,
        ambient: 1.0,
        hot: 0.5,
    };

    // Calculate effective shelf life
    const baseShelfLifeHours = shelfLifeMap[foodType] || 24;
    const multiplier = tempMultiplier[temperatureCondition] || 1.0;
    const effectiveShelfLifeHours = baseShelfLifeHours * multiplier;

    // Calculate safeUntil from reference time
    const referenceTime = cookedAt ? (cookedAt instanceof Date ? cookedAt : new Date(cookedAt)) : now;
    const safeUntil = new Date(referenceTime.getTime() + effectiveShelfLifeHours * 60 * 60 * 1000);

    // ─── Time remaining calculations ───
    const hoursUntilPickup = (pickupTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    const hoursUntilSpoilage = (safeUntil.getTime() - now.getTime()) / (1000 * 60 * 60);

    // ─── Spoilage Risk Assessment ───
    let spoilageRisk;
    if (hoursUntilSpoilage <= 0) {
        spoilageRisk = 'High'; // Already spoiled
    } else if (hoursUntilSpoilage <= 2) {
        spoilageRisk = 'High';
    } else if (hoursUntilSpoilage <= 8) {
        spoilageRisk = 'Medium';
    } else {
        spoilageRisk = 'Low';
    }

    // ─── Urgency Level Assessment ───
    let urgencyLevel;
    if (hoursUntilPickup <= 0) {
        urgencyLevel = 'Red'; // Pickup window already passed
    } else if (hoursUntilPickup <= 1 || spoilageRisk === 'High') {
        urgencyLevel = 'Red';
    } else if (hoursUntilPickup <= 4 || spoilageRisk === 'Medium') {
        urgencyLevel = 'Yellow';
    } else {
        urgencyLevel = 'Green';
    }

    // Metadata for debugging/display
    const meta = {
        baseShelfLifeHours,
        tempMultiplier: multiplier,
        effectiveShelfLifeHours,
        hoursUntilPickup: parseFloat(hoursUntilPickup.toFixed(2)),
        hoursUntilSpoilage: parseFloat(hoursUntilSpoilage.toFixed(2)),
        referenceTime: referenceTime.toISOString(),
    };

    if (isDev) {
        console.log('[SpoilageEngine] 🧪 Assessment:', {
            foodType,
            temperatureCondition,
            spoilageRisk,
            urgencyLevel,
            ...meta,
        });
    }

    return {
        spoilageRisk,
        urgencyLevel,
        safeUntil,
        meta,
    };
};

module.exports = { assessSpoilage };

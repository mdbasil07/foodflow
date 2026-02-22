/**
 * Split Allocation Engine
 *
 * Distributes a donation's quantity across multiple NGOs based on their
 * available capacity. Handles single-NGO, multi-NGO, and insufficient capacity.
 *
 * @param {number} donationQuantity - Total kg to allocate
 * @param {Array<{ngoId: string, availableCapacity: number}>} sortedNGOs
 * @returns {{ allocations: Array<{ngoId: string, allocatedQuantity: number}>, remainingQuantity: number, strategy: string }}
 */

const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;

const splitAllocation = (donationQuantity, sortedNGOs) => {
    // ─── Edge cases ───
    if (!donationQuantity || donationQuantity <= 0) {
        if (isDev) console.log('[SplitAlloc] ⚠️ Invalid quantity:', donationQuantity);
        return { allocations: [], remainingQuantity: 0, strategy: 'none' };
    }

    if (!Array.isArray(sortedNGOs) || sortedNGOs.length === 0) {
        if (isDev) console.log('[SplitAlloc] ⚠️ No NGOs available for', donationQuantity, 'kg');
        return { allocations: [], remainingQuantity: donationQuantity, strategy: 'no_ngos' };
    }

    // Filter out NGOs with zero or negative capacity
    const eligibleNGOs = sortedNGOs.filter(
        (ngo) => ngo.availableCapacity && ngo.availableCapacity > 0
    );

    if (eligibleNGOs.length === 0) {
        if (isDev) console.log('[SplitAlloc] ⚠️ No eligible NGOs (all at capacity)');
        return { allocations: [], remainingQuantity: donationQuantity, strategy: 'no_capacity' };
    }

    // Calculate total available capacity
    const totalCapacity = eligibleNGOs.reduce((sum, ngo) => sum + ngo.availableCapacity, 0);

    if (isDev) {
        console.log(`[SplitAlloc] 📊 ${donationQuantity}kg to distribute across ${eligibleNGOs.length} NGO(s) | Total capacity: ${totalCapacity.toFixed(1)}kg`);
    }

    // ─── Single NGO shortcut ───
    if (eligibleNGOs[0].availableCapacity >= donationQuantity) {
        if (isDev) console.log(`[SplitAlloc] ✅ Single NGO can handle full quantity (strategy: single)`);
        return {
            allocations: [
                {
                    ngoId: eligibleNGOs[0].ngoId,
                    allocatedQuantity: donationQuantity,
                },
            ],
            remainingQuantity: 0,
            strategy: 'single',
        };
    }

    // ─── Multi-NGO greedy allocation ───
    const allocations = [];
    let remaining = donationQuantity;
    let strategy = 'split';

    for (const ngo of eligibleNGOs) {
        if (remaining <= 0) break;

        const allocated = Math.min(ngo.availableCapacity, remaining);

        if (allocated >= 0.1) {
            allocations.push({
                ngoId: ngo.ngoId,
                allocatedQuantity: parseFloat(allocated.toFixed(2)),
            });
            remaining = parseFloat((remaining - allocated).toFixed(2));

            if (isDev) {
                console.log(`  → NGO:${String(ngo.ngoId).slice(-6)} gets ${allocated.toFixed(2)}kg (remaining: ${remaining.toFixed(2)}kg)`);
            }
        }
    }

    // Handle floating-point dust
    if (remaining > 0 && remaining < 0.01) {
        remaining = 0;
    }

    // If there's still remaining quantity, mark as insufficient
    if (remaining > 0) {
        strategy = 'insufficient_capacity';
        if (isDev) {
            console.log(`[SplitAlloc] ⚠️ Insufficient capacity: ${remaining.toFixed(2)}kg unallocated`);
        }
    } else {
        if (isDev) {
            console.log(`[SplitAlloc] ✅ Fully allocated across ${allocations.length} NGO(s) (strategy: split)`);
        }
    }

    return {
        allocations,
        remainingQuantity: remaining,
        strategy,
    };
};

/**
 * Calculate available capacity for an NGO profile.
 */
const getAvailableCapacity = (ngoProfile) => {
    if (!ngoProfile) return 0;
    const available = (ngoProfile.maxCapacityKg || 0) - (ngoProfile.currentLoadKg || 0);
    return Math.max(0, available);
};

module.exports = { splitAllocation, getAvailableCapacity };

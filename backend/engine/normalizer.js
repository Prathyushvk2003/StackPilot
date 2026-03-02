/**
 * normalizer.js — Weight normalization for MCDA.
 * 
 * Design decision: We store raw user-entered weights and normalize at
 * computation time. This lets users think in relative terms ("cost is twice
 * as important as speed") without managing percentages manually.
 * 
 * Normalization formula: w_i_norm = w_i / Σ(w_j)
 */

/**
 * Normalize an array of criteria objects so their weights sum to 1.0.
 * @param {Array} criteria - Array of { _id, weight, ... } objects
 * @returns {Map<string, number>} Map of criterionId → normalizedWeight
 */
function normalizeWeights(criteria) {
    if (!criteria || criteria.length === 0) {
        throw new Error('Cannot normalize empty criteria list');
    }

    const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);

    if (totalWeight === 0) {
        throw new Error('Total weight cannot be zero');
    }

    const normalized = new Map();
    criteria.forEach((c) => {
        normalized.set(c._id.toString(), c.weight / totalWeight);
    });

    return normalized;
}

module.exports = { normalizeWeights };

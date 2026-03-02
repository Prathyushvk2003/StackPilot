/**
 * decisionEngine.js — Core MCDA (Multi-Criteria Decision Analysis) engine.
 * 
 * Design decision: This module is a PURE FUNCTION. It has zero side effects,
 * no database calls, and no AI calls. Given stacks + criteria, it always
 * produces the same deterministic output. This ensures full auditability.
 * 
 * Algorithm: Weighted Sum Model (WSM)
 *   score(stack) = Σ [ normalizedWeight(criterion_i) × rating(stack, criterion_i) ]
 * 
 * Scores are normalized from 0–10 range to 0–1 per criterion if higherIsBetter=false.
 */
const { normalizeWeights } = require('./normalizer');

/**
 * Compute ranked scores for all stacks against given criteria.
 * 
 * @param {Array} stacks   - TechStack documents (with .ratings Map)
 * @param {Array} criteria - Criterion documents (with .weight, .higherIsBetter)
 * @returns {Object} { rankedStacks, normalizedWeights }
 */
function computeScores(stacks, criteria) {
    if (!stacks || stacks.length === 0) {
        throw new Error('At least one tech stack is required for evaluation');
    }
    if (!criteria || criteria.length === 0) {
        throw new Error('At least one criterion is required for evaluation');
    }

    // Step 1: Normalize weights so they sum to 1.0
    const normalizedWeights = normalizeWeights(criteria);

    // Step 2: Compute weighted score for each stack
    const results = stacks.map((stack) => {
        const breakdown = [];
        let totalScore = 0;

        criteria.forEach((criterion) => {
            const cid = criterion._id.toString();
            const normalizedWeight = normalizedWeights.get(cid) || 0;

            // Get raw rating (0–10), default to 0 if not rated
            let rawScore = stack.ratings instanceof Map
                ? (stack.ratings.get(cid) ?? 0)
                : (stack.ratings?.[cid] ?? 0);

            // If lower is better (e.g., cost), invert the score: (10 - rating)
            const adjustedScore = criterion.higherIsBetter ? rawScore : (10 - rawScore);

            const weightedContribution = normalizedWeight * adjustedScore;
            totalScore += weightedContribution;

            breakdown.push({
                criterionId: cid,
                criterionName: criterion.name,
                rawScore,
                adjustedScore,
                normalizedWeight: parseFloat(normalizedWeight.toFixed(4)),
                weightedContribution: parseFloat(weightedContribution.toFixed(4)),
                higherIsBetter: criterion.higherIsBetter,
            });
        });

        return {
            stackId: stack._id.toString(),
            stackName: stack.name,
            totalScore: parseFloat(totalScore.toFixed(4)),
            breakdown,
        };
    });

    // Step 3: Sort by total score descending, assign ranks
    results.sort((a, b) => b.totalScore - a.totalScore);
    results.forEach((r, idx) => { r.rank = idx + 1; });

    // Convert Map to plain object for serialization
    const weightsObj = {};
    normalizedWeights.forEach((val, key) => { weightsObj[key] = val; });

    return { rankedStacks: results, normalizedWeights: weightsObj };
}

module.exports = { computeScores };

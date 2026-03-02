/**
 * sensitivityAnalysis.js — Sensitivity analysis for MCDA decisions.
 * 
 * Design decision: We perturb each criterion's weight by ±delta and recompute
 * rankings to show the user which criteria are "swing" criteria — meaning a
 * small weight change can flip the winner.
 * 
 * This runs purely in-memory using the same decisionEngine. No DB, no AI.
 */
const { computeScores } = require('./decisionEngine');

/**
 * Run sensitivity analysis by perturbing each criterion weight.
 * 
 * @param {Array} stacks    - TechStack objects
 * @param {Array} criteria  - Criterion objects
 * @param {number} delta    - Amount to shift each weight (default: 0.5 on 1–10 scale)
 * @returns {Array} Array of perturbation results per criterion
 */
function runSensitivity(stacks, criteria, delta = 0.5) {
    const baseResult = computeScores(stacks, criteria);
    const baseWinner = baseResult.rankedStacks[0]?.stackId;

    const sensitivityResults = criteria.map((criterion) => {
        const cid = criterion._id.toString();

        // Perturb upward
        const criteriaUp = criteria.map((c) =>
            c._id.toString() === cid
                ? { ...c._doc || c, weight: Math.min(c.weight + delta, 100) }
                : c._doc || c
        );
        const resultUp = computeScores(stacks, criteriaUp);

        // Perturb downward
        const criteriaDown = criteria.map((c) =>
            c._id.toString() === cid
                ? { ...c._doc || c, weight: Math.max(c.weight - delta, 0.1) }
                : c._doc || c
        );
        const resultDown = computeScores(stacks, criteriaDown);

        const winnerUp = resultUp.rankedStacks[0]?.stackId;
        const winnerDown = resultDown.rankedStacks[0]?.stackId;

        return {
            criterionId: cid,
            criterionName: criterion.name,
            baseWeight: criterion.weight,
            perturbUp: {
                weight: Math.min(criterion.weight + delta, 100),
                rankedStacks: resultUp.rankedStacks.map((s) => ({
                    stackId: s.stackId,
                    stackName: s.stackName,
                    totalScore: s.totalScore,
                    rank: s.rank,
                })),
                winnerChanged: winnerUp !== baseWinner,
                newWinner: resultUp.rankedStacks[0]?.stackName,
            },
            perturbDown: {
                weight: Math.max(criterion.weight - delta, 0.1),
                rankedStacks: resultDown.rankedStacks.map((s) => ({
                    stackId: s.stackId,
                    stackName: s.stackName,
                    totalScore: s.totalScore,
                    rank: s.rank,
                })),
                winnerChanged: winnerDown !== baseWinner,
                newWinner: resultDown.rankedStacks[0]?.stackName,
            },
            // A "swing" criterion can flip the winner
            isSwingCriterion: winnerUp !== baseWinner || winnerDown !== baseWinner,
        };
    });

    return {
        baseRanking: baseResult.rankedStacks.map((s) => ({
            stackId: s.stackId,
            stackName: s.stackName,
            totalScore: s.totalScore,
            rank: s.rank,
        })),
        baseWinner: baseResult.rankedStacks[0]?.stackName,
        sensitivityResults,
    };
}

module.exports = { runSensitivity };

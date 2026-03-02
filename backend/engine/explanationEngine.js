/**
 * explanationEngine.js — Rule-based explanation generator.
 * 
 * Design decision: All reasoning is deterministic and derived from the 
 * score data. Rules encode intuitions like "if a criterion has the highest
 * weight AND the winner scores highest on it, that is the primary driver."
 * 
 * This module returns structured data that can be read by humans as-is,
 * or optionally passed to the aiPolisher.js for language refinement.
 * 
 * No ML, no randomness — the same inputs always produce the same explanation.
 */

/**
 * Generate a human-readable explanation for a decision result.
 * 
 * @param {Object} decisionResult - Output from computeScores()
 * @param {Array}  criteria       - Criterion objects (for context)
 * @param {Object} project        - Project profile (for context)
 * @returns {Object} { summary, keyDrivers, warnings, fullText }
 */
function generateExplanation(decisionResult, criteria, project) {
    const { rankedStacks, normalizedWeights } = decisionResult;

    if (!rankedStacks || rankedStacks.length === 0) {
        return { summary: 'No stacks to explain.', keyDrivers: [], warnings: [], fullText: '' };
    }

    const winner = rankedStacks[0];
    const runnerUp = rankedStacks[1];
    const warnings = [];
    const keyDrivers = [];

    // Find the criterion with the highest normalized weight
    const topCriteria = [...criteria]
        .sort((a, b) => (normalizedWeights[b._id] || 0) - (normalizedWeights[a._id] || 0))
        .slice(0, 3);

    // Rule 1: Identify what drove the winner's score
    winner.breakdown
        .sort((a, b) => b.weightedContribution - a.weightedContribution)
        .slice(0, 3)
        .forEach((item) => {
            keyDrivers.push({
                criterion: item.criterionName,
                contribution: item.weightedContribution,
                normalizedWeight: item.normalizedWeight,
                rawScore: item.rawScore,
                reason: `${winner.stackName} scored ${item.rawScore}/10 on "${item.criterionName}" (weight: ${(item.normalizedWeight * 100).toFixed(1)}%), contributing ${(item.weightedContribution * 10).toFixed(2)} points.`,
            });
        });

    // Rule 2: Warn if winner won by a very small margin
    if (runnerUp) {
        const margin = winner.totalScore - runnerUp.totalScore;
        if (margin < 0.3) {
            warnings.push(
                `⚠️ The margin between "${winner.stackName}" and "${runnerUp.stackName}" is very small (${(margin * 10).toFixed(2)} pts). Small weight changes could flip the ranking.`
            );
        }
    }

    // Rule 3: Warn if any criterion has no ratings
    const unratedCriteria = criteria.filter((c) => {
        return rankedStacks.every((s) => {
            const item = s.breakdown.find((b) => b.criterionId === c._id.toString());
            return !item || item.rawScore === 0;
        });
    });
    if (unratedCriteria.length > 0) {
        warnings.push(
            `⚠️ The following criteria have zero scores for all stacks: ${unratedCriteria.map((c) => c.name).join(', ')}. Consider providing ratings.`
        );
    }

    // Rule 4: Detect if the winner is weak on the most important criterion
    const topCriterion = topCriteria[0];
    if (topCriterion) {
        const winnerTopScore = winner.breakdown.find(
            (b) => b.criterionId === topCriterion._id.toString()
        );
        if (winnerTopScore && winnerTopScore.rawScore < 5) {
            warnings.push(
                `⚠️ "${winner.stackName}" scores below average (${winnerTopScore.rawScore}/10) on "${topCriterion.name}", which is your most heavily weighted criterion. Review this carefully.`
            );
        }
    }

    // Build full text explanation
    const rankingList = rankedStacks
        .map((s) => `  ${s.rank}. ${s.stackName} — Score: ${(s.totalScore * 10).toFixed(2)}/10`)
        .join('\n');

    const driversText = keyDrivers.map((d) => `  • ${d.reason}`).join('\n');

    const projectContext = project
        ? `This evaluation was conducted for a ${project.stage}-stage ${project.productType} startup with a ${project.budget} budget, a team of ${project.teamSize}, and ${project.scalabilityExpectation} scalability expectations.`
        : '';

    const fullText = `
=== STACKPILOT DECISION SUMMARY ===

${projectContext}

RANKING:
${rankingList}

WINNER: ${winner.stackName} (Score: ${(winner.totalScore * 10).toFixed(2)}/10)
${runnerUp ? `Runner-up: ${runnerUp.stackName} (Score: ${(runnerUp.totalScore * 10).toFixed(2)}/10)` : ''}

KEY DRIVERS FOR "${winner.stackName.toUpperCase()}":
${driversText}

MOST IMPORTANT CRITERIA (by weight):
${topCriteria.map((c, i) => `  ${i + 1}. ${c.name} (${((normalizedWeights[c._id] || 0) * 100).toFixed(1)}%)`).join('\n')}

${warnings.length > 0 ? 'WARNINGS:\n' + warnings.map((w) => `  ${w}`).join('\n') : ''}

This ranking was computed using the Weighted Sum Model (WSM) — a deterministic, fully transparent Multi-Criteria Decision Analysis algorithm. All rankings are based solely on the scores and weights you provided.
`.trim();

    return {
        summary: `"${winner.stackName}" is the recommended stack based on your criteria and weights.`,
        keyDrivers,
        warnings,
        fullText,
        rankedStacks: rankedStacks.map((s) => ({
            rank: s.rank,
            name: s.stackName,
            score: parseFloat((s.totalScore * 10).toFixed(2)),
        })),
    };
}

module.exports = { generateExplanation };

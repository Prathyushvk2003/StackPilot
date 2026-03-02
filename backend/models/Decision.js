/**
 * Decision.js — A saved decision result for a project.
 * Stores the complete audit trail: ranked stacks, per-criterion breakdowns,
 * normalized weights used, and the generated explanation text.
 */
const mongoose = require('mongoose');

const scoreBreakdownSchema = new mongoose.Schema({
    criterionId: String,
    criterionName: String,
    rawScore: Number,       // original 0–10 rating
    normalizedWeight: Number,
    weightedContribution: Number, // normalizedWeight × rawScore
}, { _id: false });

const rankedStackSchema = new mongoose.Schema({
    stackId: String,
    stackName: String,
    totalScore: Number,     // sum of all weightedContributions
    rank: Number,
    breakdown: [scoreBreakdownSchema],
}, { _id: false });

const decisionSchema = new mongoose.Schema(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Project',
            required: true,
        },
        rankedStacks: [rankedStackSchema],
        normalizedWeights: {
            type: Map,
            of: Number,
        },
        rawExplanation: String,    // from rule-based engine
        polishedExplanation: String, // from AI polisher (optional)
        criteriaSnapshot: mongoose.Schema.Types.Mixed, // criteria as-used
        version: {
            type: Number,
            default: 1,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Decision', decisionSchema);

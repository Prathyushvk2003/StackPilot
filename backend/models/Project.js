/**
 * Project.js — Mongoose model for the startup profile.
 * Captures all context used to frame the decision (stage, team, budget, etc.)
 */
const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Project name is required'],
            trim: true,
            maxlength: [100, 'Project name cannot exceed 100 characters'],
        },
        stage: {
            type: String,
            enum: ['idea', 'mvp', 'growth', 'scale'],
            required: [true, 'Startup stage is required'],
        },
        teamSize: {
            type: Number,
            required: [true, 'Team size is required'],
            min: [1, 'Team size must be at least 1'],
        },
        budget: {
            type: String,
            enum: ['bootstrap', 'seed', 'series-a', 'series-b+'],
            required: [true, 'Budget range is required'],
        },
        productType: {
            type: String,
            enum: ['saas', 'marketplace', 'mobile-app', 'api', 'e-commerce', 'internal-tool', 'other'],
            required: [true, 'Product type is required'],
        },
        scalabilityExpectation: {
            type: String,
            enum: ['low', 'medium', 'high', 'extreme'],
            required: [true, 'Scalability expectation is required'],
        },
        description: {
            type: String,
            maxlength: [500, 'Description cannot exceed 500 characters'],
            default: '',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);

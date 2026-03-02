/**
 * TechStack.js — A candidate technology stack being evaluated.
 * Each stack stores a ratings map: criterionId → score (0–10).
 * Design decision: Using a Map allows flexible, schema-free criterion  
 * associations without requiring a join table.
 */
const mongoose = require('mongoose');

const techStackSchema = new mongoose.Schema(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Project',
            required: true,
        },
        name: {
            type: String,
            required: [true, 'Stack name is required'],
            trim: true,
            maxlength: [100, 'Stack name cannot exceed 100 characters'],
        },
        description: {
            type: String,
            maxlength: [500, 'Description cannot exceed 500 characters'],
            default: '',
        },
        // Key: criterionId (string), Value: score 0–10
        ratings: {
            type: Map,
            of: {
                type: Number,
                min: 0,
                max: 10,
            },
            default: {},
        },
        color: {
            type: String,
            default: '#6366f1', // default indigo color for radar chart
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('TechStack', techStackSchema);

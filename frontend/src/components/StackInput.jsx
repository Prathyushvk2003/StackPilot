/**
 * StackInput.jsx — Add/edit/remove candidate tech stacks and their criterion ratings.
 */
import { useState } from 'react';
import { useDecision } from '../context/DecisionContext';

const STACK_EMOJIS = { 1: '🔵', 2: '🟣', 3: '🟢', 4: '🟡', 5: '🔴', 6: '🟠' };
const PRESETS = [
    'MERN Stack', 'MEAN Stack', 'Next.js + Supabase', 'Django + React', 'Laravel + Vue',
    'FastAPI + React', 'Rails + React', 'Spring Boot + Angular', 'Go + React', 'Nuxt.js + PocketBase',
];

export default function StackInput() {
    const { stacks, criteria, addStack, updateStack, removeStack } = useDecision();

    const [newStack, setNewStack] = useState({ name: '', description: '' });
    const [editingRatings, setEditingRatings] = useState(null); // stackId currently being rated

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!newStack.name.trim()) return;
        await addStack(newStack);
        setNewStack({ name: '', description: '' });
    };

    const handleRatingChange = async (stack, criterionId, value) => {
        const currentRatings = Object.fromEntries(stack.ratings || new Map());
        const updatedRatings = { ...currentRatings, [criterionId]: Number(value) };
        await updateStack(stack._id, { ratings: updatedRatings });
    };

    const getRating = (stack, criterionId) => {
        if (stack.ratings instanceof Map) return stack.ratings.get(criterionId) ?? 5;
        return stack.ratings?.[criterionId] ?? 5;
    };

    return (
        <div className="space-y-5 animate-fade-in">
            {/* Add stack form */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-slate-100 mb-4">➕ Add Candidate Stack</h3>
                <form onSubmit={handleAdd} className="space-y-3">
                    <div className="flex gap-3">
                        <div className="flex-1">
                            <input className="input-field" placeholder="Stack name (e.g. MERN, Next.js + Supabase)" value={newStack.name}
                                onChange={(e) => setNewStack((s) => ({ ...s, name: e.target.value }))} list="stack-presets" required />
                            <datalist id="stack-presets">{PRESETS.map((p) => <option key={p} value={p} />)}</datalist>
                        </div>
                        <button type="submit" className="btn-primary px-5 py-2.5">Add</button>
                    </div>
                    <input className="input-field text-xs" placeholder="Optional: brief description" value={newStack.description}
                        onChange={(e) => setNewStack((s) => ({ ...s, description: e.target.value }))} />
                </form>
            </div>

            {/* Stack cards */}
            {stacks.length === 0 ? (
                <div className="glass-card p-10 text-center">
                    <div className="text-4xl mb-3">🧱</div>
                    <p className="text-slate-400">No stacks yet. Add your first candidate above.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {stacks.map((stack, idx) => (
                        <div key={stack._id} className="glass-card p-5">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
                                        style={{ background: stack.color + '22', color: stack.color, border: `1px solid ${stack.color}44` }}>
                                        {idx + 1}
                                    </div>
                                    <div>
                                        <div className="font-semibold text-slate-100">{stack.name}</div>
                                        {stack.description && <div className="text-xs text-slate-500 mt-0.5">{stack.description}</div>}
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setEditingRatings(editingRatings === stack._id ? null : stack._id)}
                                        className="btn-secondary text-xs"
                                    >
                                        {editingRatings === stack._id ? 'Hide' : '⭐ Rate'}
                                    </button>
                                    <button onClick={() => removeStack(stack._id)} className="btn-danger text-xs">✕</button>
                                </div>
                            </div>

                            {/* Ratings */}
                            {editingRatings === stack._id && criteria.length > 0 && (
                                <div className="space-y-3 pt-4 border-t border-indigo-900/40">
                                    <div className="text-xs font-semibold text-indigo-400 mb-2 uppercase tracking-wider">Rate this stack (0 = worst, 10 = best per criterion)</div>
                                    {criteria.map((c) => {
                                        const rating = getRating(stack, c._id);
                                        return (
                                            <div key={c._id} className="flex items-center gap-4">
                                                <div className="w-36 text-xs text-slate-400 truncate" title={c.name}>{c.name}</div>
                                                <input type="range" min="0" max="10" step="1" value={rating}
                                                    onChange={(e) => handleRatingChange(stack, c._id, e.target.value)}
                                                    className="flex-1" />
                                                <div className="w-8 text-center text-sm font-bold"
                                                    style={{ color: rating >= 7 ? '#34d399' : rating >= 4 ? '#fbbf24' : '#f87171' }}>
                                                    {rating}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            {editingRatings === stack._id && criteria.length === 0 && (
                                <div className="text-xs text-amber-400 pt-3 border-t border-indigo-900/40">
                                    ⚠️ Add evaluation criteria first from the "Criteria & Weights" tab.
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

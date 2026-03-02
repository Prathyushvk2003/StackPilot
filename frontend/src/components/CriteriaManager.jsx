/**
 * CriteriaManager.jsx — Add/edit/remove evaluation criteria with weight sliders.
 * Weight normalization is shown live so users understand relative importance.
 */
import { useState, useMemo } from 'react';
import { useDecision } from '../context/DecisionContext';

const CRITERION_SUGGESTIONS = [
    'Development Speed', 'Team Experience', 'Cost / Monthly Infra', 'Scalability',
    'Community & Ecosystem', 'Security', 'Performance', 'Hiring Pool', 'Vendor Lock-in Risk', 'Long-term Maintainability',
];

export default function CriteriaManager() {
    const { criteria, addCriterion, updateCriterion, removeCriterion } = useDecision();
    const [form, setForm] = useState({ name: '', description: '', weight: 5, higherIsBetter: true });

    const totalWeight = useMemo(() => criteria.reduce((s, c) => s + c.weight, 0), [criteria]);

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) return;
        await addCriterion({ ...form, weight: Number(form.weight) });
        setForm({ name: '', description: '', weight: 5, higherIsBetter: true });
    };

    const handleWeightChange = async (criterion, newWeight) => {
        await updateCriterion(criterion._id, { weight: Number(newWeight) });
    };

    const getNormalized = (w) => totalWeight > 0 ? ((w / totalWeight) * 100).toFixed(1) : '0.0';

    return (
        <div className="space-y-5 animate-fade-in">
            {/* Add criterion form */}
            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-slate-100 mb-4">➕ Add Evaluation Criterion</h3>
                <form onSubmit={handleAdd} className="space-y-3">
                    <div className="flex gap-3">
                        <div className="flex-1">
                            <input className="input-field" placeholder="Criterion name (e.g. Development Speed)" value={form.name}
                                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} list="criterion-presets" required />
                            <datalist id="criterion-presets">
                                {CRITERION_SUGGESTIONS.map((s) => <option key={s} value={s} />)}
                            </datalist>
                        </div>
                        <button type="submit" className="btn-primary px-5 py-2.5">Add</button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <input className="input-field text-xs" placeholder="Optional description" value={form.description}
                            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />

                        <label className="flex items-center gap-3 cursor-pointer glass-card px-4 py-3">
                            <input type="checkbox" className="w-4 h-4 accent-indigo-500" checked={form.higherIsBetter}
                                onChange={(e) => setForm((p) => ({ ...p, higherIsBetter: e.target.checked }))} />
                            <div>
                                <div className="text-xs font-medium text-slate-300">Higher is better</div>
                                <div className="text-xs text-slate-500">{form.higherIsBetter ? '(e.g. performance, speed)' : '(e.g. cost — lower = better)'}</div>
                            </div>
                        </label>
                    </div>
                </form>
            </div>

            {/* Weight summary */}
            {criteria.length > 0 && (
                <div className="glass-card p-4 flex items-center justify-between">
                    <span className="text-sm text-slate-400">
                        Total raw weight: <span className="text-indigo-300 font-semibold">{totalWeight.toFixed(1)}</span>
                    </span>
                    <span className="text-xs text-emerald-400 font-medium">
                        ✓ Normalized automatically → always sums to 100%
                    </span>
                </div>
            )}

            {/* Criteria list */}
            {criteria.length === 0 ? (
                <div className="glass-card p-10 text-center">
                    <div className="text-4xl mb-3">⚙️</div>
                    <p className="text-slate-400">No criteria yet. Add your first evaluation criterion above.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {criteria.map((c, idx) => (
                        <div key={c._id} className="glass-card p-5">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 rounded-full bg-indigo-900 text-indigo-300 text-xs font-bold flex items-center justify-center">
                                        {idx + 1}
                                    </span>
                                    <div>
                                        <div className="font-medium text-slate-100">{c.name}</div>
                                        <div className="flex gap-2 mt-1">
                                            {c.description && <span className="text-xs text-slate-500">{c.description}</span>}
                                            <span className="text-xs px-2 py-0.5 rounded-full" style={{
                                                background: c.higherIsBetter ? 'rgba(52,211,153,0.1)' : 'rgba(251,146,60,0.1)',
                                                color: c.higherIsBetter ? '#34d399' : '#fb923c',
                                                border: `1px solid ${c.higherIsBetter ? 'rgba(52,211,153,0.2)' : 'rgba(251,146,60,0.2)'}`,
                                            }}>
                                                {c.higherIsBetter ? '↑ higher = better' : '↓ lower = better'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <button onClick={() => removeCriterion(c._id)} className="btn-danger text-xs">✕</button>
                            </div>

                            {/* Weight slider */}
                            <div className="flex items-center gap-4">
                                <span className="text-xs text-slate-500 w-12">Weight</span>
                                <input type="range" min="0.1" max="10" step="0.1" value={c.weight}
                                    onChange={(e) => handleWeightChange(c, e.target.value)}
                                    className="flex-1" />
                                <div className="w-10 text-right text-sm font-bold text-slate-300">{c.weight.toFixed(1)}</div>

                                {/* Normalized percentage pill */}
                                <div className="min-w-[60px] text-right">
                                    <span className="text-xs font-bold px-2.5 py-1 rounded-full"
                                        style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.25)' }}>
                                        {getNormalized(c.weight)}%
                                    </span>
                                </div>
                            </div>

                            {/* Weight bar */}
                            <div className="mt-2 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                <div className="h-full rounded-full transition-all duration-300"
                                    style={{ width: `${getNormalized(c.weight)}%`, background: 'linear-gradient(90deg, #6366f1, #8b5cf6)' }} />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

/**
 * Evaluate.jsx — Step 2: Manage stacks, criteria & weights, then run decision.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDecision } from '../context/DecisionContext';
import StackInput from '../components/StackInput';
import CriteriaManager from '../components/CriteriaManager';

export default function Evaluate() {
    const navigate = useNavigate();
    const { project, stacks, criteria, computeDecision, loading } = useDecision();
    const [activeTab, setActiveTab] = useState('stacks');

    // Redirect if no project
    useEffect(() => {
        if (!project) navigate('/');
    }, [project, navigate]);

    const handleEvaluate = async () => {
        if (stacks.length < 2) {
            alert('Please add at least 2 tech stack candidates.');
            return;
        }
        if (criteria.length < 1) {
            alert('Please add at least 1 evaluation criterion.');
            return;
        }
        const result = await computeDecision();
        if (result) navigate('/results');
    };

    const totalWeight = criteria.reduce((s, c) => s + c.weight, 0);

    if (!project) return null;

    return (
        <div className="animate-slide-up">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="text-5xl mb-3">⚖️</div>
                <h1 className="text-3xl font-bold text-slate-100 mb-2">Evaluate Tech Stacks</h1>
                <p className="text-slate-400 text-sm">
                    Add your candidate stacks and rating criteria, then set weights to reflect your priorities.
                </p>
            </div>

            {/* Status bar */}
            <div className="glass-card p-4 mb-6 flex flex-wrap gap-4 items-center justify-between">
                <div className="flex gap-4 flex-wrap">
                    <div className="text-center">
                        <div className="text-2xl font-bold text-indigo-400">{stacks.length}</div>
                        <div className="text-xs text-slate-500">Stacks</div>
                    </div>
                    <div className="w-px bg-slate-700"></div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-violet-400">{criteria.length}</div>
                        <div className="text-xs text-slate-500">Criteria</div>
                    </div>
                    <div className="w-px bg-slate-700"></div>
                    <div className="text-center">
                        <div className={`text-2xl font-bold ${criteria.length > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                            {criteria.length > 0 ? '100%' : '—'}
                        </div>
                        <div className="text-xs text-slate-500">Normalized Weight</div>
                    </div>
                </div>

                <button
                    onClick={handleEvaluate}
                    disabled={loading || stacks.length < 2 || criteria.length < 1}
                    className="btn-primary"
                >
                    {loading ? '⏳ Computing…' : '🧮 Run Evaluation →'}
                </button>
            </div>

            {/* Validation hints */}
            {(stacks.length < 2 || criteria.length < 1) && (
                <div className="mb-5 p-3 rounded-xl text-sm flex gap-2 items-start" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', color: '#fbbf24' }}>
                    <span>⚠️</span>
                    <div>
                        {stacks.length < 2 && <div>Add at least <strong>2 tech stacks</strong> to compare.</div>}
                        {criteria.length < 1 && <div>Add at least <strong>1 evaluation criterion</strong> with a weight.</div>}
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
                {[
                    { key: 'stacks', label: `Stacks (${stacks.length})`, icon: '🧱' },
                    { key: 'criteria', label: `Criteria & Weights (${criteria.length})`, icon: '⚙️' },
                ].map((t) => (
                    <button
                        key={t.key}
                        onClick={() => setActiveTab(t.key)}
                        className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${activeTab === t.key ? 'step-active' : 'btn-secondary'
                            }`}
                    >
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            {/* Tab content */}
            {activeTab === 'stacks' ? <StackInput /> : <CriteriaManager />}
        </div>
    );
}

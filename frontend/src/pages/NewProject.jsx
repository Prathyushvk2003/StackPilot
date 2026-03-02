/**
 * NewProject.jsx — Step 1: Capture startup profile.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDecision } from '../context/DecisionContext';

const SELECT_CLASSES = 'input-field';

export default function NewProject() {
    const navigate = useNavigate();
    const { saveProject, project, loading } = useDecision();

    const [form, setForm] = useState({
        name: project?.name || '',
        description: project?.description || '',
        stage: project?.stage || 'mvp',
        teamSize: project?.teamSize || 3,
        budget: project?.budget || 'seed',
        productType: project?.productType || 'saas',
        scalabilityExpectation: project?.scalabilityExpectation || 'medium',
    });

    const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        const proj = await saveProject({ ...form, teamSize: Number(form.teamSize) });
        if (proj) navigate('/evaluate');
    };

    const SelectField = ({ label, name, value, options }) => (
        <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
            <select className={SELECT_CLASSES} value={value} onChange={(e) => set(name, e.target.value)}>
                {options.map(([val, lbl]) => <option key={val} value={val}>{lbl}</option>)}
            </select>
        </div>
    );

    return (
        <div className="max-w-2xl mx-auto animate-slide-up">
            {/* Header */}
            <div className="text-center mb-10">
                <div className="text-5xl mb-4">🏗️</div>
                <h1 className="text-3xl font-bold text-slate-100 mb-2">Define Your Startup</h1>
                <p className="text-slate-400">This context shapes your evaluation and explanation output.</p>
            </div>

            <form onSubmit={handleSubmit} className="glass-card p-8 space-y-5">
                {/* Name */}
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Project / Startup Name <span className="text-red-400">*</span></label>
                    <input className="input-field" type="text" placeholder="e.g. TruckFlow SaaS" value={form.name}
                        onChange={(e) => set('name', e.target.value)} required maxLength={100} />
                </div>

                {/* Description */}
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Brief Description</label>
                    <textarea className="input-field resize-none" rows={2} placeholder="What does your startup do?" value={form.description}
                        onChange={(e) => set('description', e.target.value)} maxLength={500} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <SelectField label="Startup Stage *" name="stage" value={form.stage} options={[
                        ['idea', '💡 Idea / Pre-product'], ['mvp', '🚀 MVP'], ['growth', '📈 Growth'], ['scale', '🌐 Scale'],
                    ]} />
                    <SelectField label="Budget Range *" name="budget" value={form.budget} options={[
                        ['bootstrap', '🟢 Bootstrap / Self-funded'], ['seed', '🔵 Seed funded'],
                        ['series-a', '🟣 Series A'], ['series-b+', '🟡 Series B+'],
                    ]} />
                    <SelectField label="Product Type *" name="productType" value={form.productType} options={[
                        ['saas', 'SaaS'], ['marketplace', 'Marketplace'], ['mobile-app', 'Mobile App'],
                        ['api', 'API / Platform'], ['e-commerce', 'E-Commerce'], ['internal-tool', 'Internal Tool'], ['other', 'Other'],
                    ]} />
                    <SelectField label="Scalability Expectation *" name="scalabilityExpectation" value={form.scalabilityExpectation} options={[
                        ['low', '📉 Low — small user base'], ['medium', '📊 Medium — tens of thousands'],
                        ['high', '📈 High — hundreds of thousands'], ['extreme', '🚀 Extreme — millions+'],
                    ]} />
                </div>

                {/* Team size */}
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                        Team Size: <span className="text-indigo-300 font-bold">{form.teamSize}</span> {form.teamSize === 1 ? 'person' : 'people'}
                    </label>
                    <input type="range" min="1" max="50" value={form.teamSize}
                        onChange={(e) => set('teamSize', e.target.value)} className="w-full" />
                    <div className="flex justify-between text-xs text-slate-600 mt-1">
                        <span>1 (solo)</span><span>10</span><span>25</span><span>50</span>
                    </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full justify-center text-base py-4 mt-2">
                    {loading ? 'Saving…' : 'Continue to Evaluation →'}
                </button>
            </form>
        </div>
    );
}

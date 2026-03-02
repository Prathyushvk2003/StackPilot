/**
 * DecisionContext.jsx — Global state for the StackPilot decision flow.
 * 
 * Manages: current project, stacks list, criteria list, decision result.
 * Provides CRUD helpers that call the API and update local state atomically.
 */
import { createContext, useContext, useState, useCallback } from 'react';
import * as api from '../api/apiClient';
import toast from 'react-hot-toast';

const DecisionContext = createContext(null);

export function DecisionProvider({ children }) {
    const [project, setProject] = useState(null);
    const [stacks, setStacks] = useState([]);
    const [criteria, setCriteria] = useState([]);
    const [decision, setDecision] = useState(null);
    const [sensitivity, setSensitivity] = useState(null);
    const [loading, setLoading] = useState(false);

    // ── Project ───────────────────────────────────────────────
    const saveProject = useCallback(async (data) => {
        setLoading(true);
        try {
            let res;
            if (project?._id) {
                res = await api.updateProject(project._id, data);
            } else {
                res = await api.createProject(data);
            }
            setProject(res.data.data);
            toast.success('Project saved!');
            return res.data.data;
        } catch (e) {
            toast.error(e.response?.data?.message || 'Failed to save project');
            throw e;
        } finally {
            setLoading(false);
        }
    }, [project]);

    const loadProject = useCallback(async (id) => {
        setLoading(true);
        try {
            const [projRes, stackRes, critRes] = await Promise.all([
                api.getProject(id),
                api.getStacks(id),
                api.getCriteria(id),
            ]);
            setProject(projRes.data.data);
            setStacks(stackRes.data.data);
            setCriteria(critRes.data.data);
            setDecision(null);
            setSensitivity(null);
        } catch (e) {
            toast.error('Failed to load project');
        } finally {
            setLoading(false);
        }
    }, []);

    // ── Stacks ────────────────────────────────────────────────
    const addStack = useCallback(async (data) => {
        if (!project?._id) return;
        setLoading(true);
        try {
            const res = await api.createStack(project._id, data);
            setStacks((prev) => [...prev, res.data.data]);
            toast.success('Stack added');
            return res.data.data;
        } catch (e) {
            toast.error(e.response?.data?.message || 'Failed to add stack');
        } finally { setLoading(false); }
    }, [project]);

    const updateStack = useCallback(async (stackId, data) => {
        if (!project?._id) return;
        try {
            const res = await api.updateStack(project._id, stackId, data);
            setStacks((prev) => prev.map((s) => s._id === stackId ? res.data.data : s));
        } catch (e) {
            toast.error('Failed to update stack');
        }
    }, [project]);

    const removeStack = useCallback(async (stackId) => {
        if (!project?._id) return;
        try {
            await api.deleteStack(project._id, stackId);
            setStacks((prev) => prev.filter((s) => s._id !== stackId));
            toast.success('Stack removed');
        } catch (e) {
            toast.error('Failed to remove stack');
        }
    }, [project]);

    // ── Criteria ─────────────────────────────────────────────
    const addCriterion = useCallback(async (data) => {
        if (!project?._id) return;
        setLoading(true);
        try {
            const res = await api.createCriterion(project._id, data);
            setCriteria((prev) => [...prev, res.data.data]);
            toast.success('Criterion added');
            return res.data.data;
        } catch (e) {
            toast.error(e.response?.data?.message || 'Failed to add criterion');
        } finally { setLoading(false); }
    }, [project]);

    const updateCriterion = useCallback(async (cId, data) => {
        if (!project?._id) return;
        try {
            const res = await api.updateCriterion(project._id, cId, data);
            setCriteria((prev) => prev.map((c) => c._id === cId ? res.data.data : c));
        } catch (e) {
            toast.error('Failed to update criterion');
        }
    }, [project]);

    const removeCriterion = useCallback(async (cId) => {
        if (!project?._id) return;
        try {
            await api.deleteCriterion(project._id, cId);
            setCriteria((prev) => prev.filter((c) => c._id !== cId));
            toast.success('Criterion removed');
        } catch (e) {
            toast.error('Failed to remove criterion');
        }
    }, [project]);

    // ── Decision ──────────────────────────────────────────────
    const computeDecision = useCallback(async () => {
        if (!project?._id) return;
        setLoading(true);
        try {
            const res = await api.runDecision(project._id);
            setDecision(res.data.data);
            toast.success('Decision computed!');
            return res.data.data;
        } catch (e) {
            toast.error(e.response?.data?.message || 'Failed to compute decision');
        } finally { setLoading(false); }
    }, [project]);

    const computeSensitivity = useCallback(async (weightOverrides = {}, delta = 1) => {
        if (!project?._id) return;
        try {
            const res = await api.runSensitivity(project._id, { weightOverrides, delta });
            setSensitivity(res.data.data);
            return res.data.data;
        } catch (e) {
            console.error('Sensitivity error:', e);
        }
    }, [project]);

    const resetDecision = useCallback(() => {
        setProject(null);
        setStacks([]);
        setCriteria([]);
        setDecision(null);
        setSensitivity(null);
    }, []);

    return (
        <DecisionContext.Provider value={{
            project, stacks, criteria, decision, sensitivity, loading,
            saveProject, loadProject,
            addStack, updateStack, removeStack,
            addCriterion, updateCriterion, removeCriterion,
            computeDecision, computeSensitivity,
            setDecision, resetDecision,
        }}>
            {children}
        </DecisionContext.Provider>
    );
}

export const useDecision = () => {
    const ctx = useContext(DecisionContext);
    if (!ctx) throw new Error('useDecision must be used within DecisionProvider');
    return ctx;
};

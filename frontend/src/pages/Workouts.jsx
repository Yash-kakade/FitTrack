import { useState, useEffect } from 'react';
import { Clock, Flame, Dumbbell, Plus, X } from 'lucide-react';
import { api } from '../services/api';

export default function Workouts() {
    const [data, setData] = useState({ workouts: [], total: 0 });
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({
        workout_type: 'chest', duration_minutes: 60,
        calories_burned: 400, notes: '', exercises: []
    });
    const [exForm, setExForm] = useState({ name: '', sets: 3, reps: 10, weight_kg: 0 });

    const loadWorkouts = () => {
        api.getWorkouts()
            .then(setData)
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => { loadWorkouts(); }, []);

    const addExercise = () => {
        if (!exForm.name) return;
        setForm(f => ({ ...f, exercises: [...f.exercises, { ...exForm, muscle_group: form.workout_type }] }));
        setExForm({ name: '', sets: 3, reps: 10, weight_kg: 0 });
    };

    const removeExercise = (idx) => {
        setForm(f => ({ ...f, exercises: f.exercises.filter((_, i) => i !== idx) }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.addWorkout({ ...form, date: new Date().toISOString() });
            setShowModal(false);
            setForm({ workout_type: 'chest', duration_minutes: 60, calories_burned: 400, notes: '', exercises: [] });
            loadWorkouts();
        } catch (err) { console.error(err); }
    };

    if (loading) return <div className="loading-container"><div className="loader"></div></div>;

    return (
        <>
            <div className="workout-header">
                <div className="page-header" style={{ marginBottom: 0 }}>
                    <h1>🏋️ Workouts</h1>
                    <p>{data.total} sessions logged</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={18} /> Log Workout
                </button>
            </div>

            <div className="workout-cards-grid">
                {data.workouts.map(w => (
                    <div className="workout-card" key={w.id}>
                        <div className="workout-card-header">
                            <span className={`workout-type-badge ${w.workout_type}`}>{w.workout_type}</span>
                            <span className="workout-card-date">
                                {new Date(w.date).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                        </div>
                        <div className="workout-meta">
                            <span><Clock size={14} /> {w.duration_minutes} min</span>
                            <span><Flame size={14} /> {w.calories_burned} kcal</span>
                            <span><Dumbbell size={14} /> {w.exercises.length} exercises</span>
                        </div>
                        {w.exercises.length > 0 && (
                            <div className="exercise-list">
                                {w.exercises.map(ex => (
                                    <div className="exercise-item" key={ex.id}>
                                        <span>{ex.name}</span>
                                        <span className="exercise-detail">
                                            {ex.sets}×{ex.reps} {ex.weight_kg > 0 ? `@ ${ex.weight_kg.toFixed(1)}kg` : ''}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Add Workout Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal">
                        <h2>Log Workout</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Workout Type</label>
                                    <select value={form.workout_type} onChange={e => setForm(f => ({ ...f, workout_type: e.target.value }))}>
                                        {['chest', 'back', 'legs', 'shoulders', 'arms', 'cardio'].map(t =>
                                            <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                                        )}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Duration (min)</label>
                                    <input type="number" value={form.duration_minutes} onChange={e => setForm(f => ({ ...f, duration_minutes: +e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label>Calories Burned</label>
                                    <input type="number" value={form.calories_burned} onChange={e => setForm(f => ({ ...f, calories_burned: +e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label>Notes</label>
                                    <input type="text" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional..." />
                                </div>
                            </div>

                            {/* Exercises */}
                            <h3 style={{ marginTop: '1.5rem', marginBottom: '0.75rem', fontSize: '0.9rem', color: '#94a3b8' }}>EXERCISES</h3>
                            {form.exercises.map((ex, i) => (
                                <div key={i} className="exercise-item" style={{ padding: '8px 0' }}>
                                    <span>{ex.name} — {ex.sets}×{ex.reps} @ {ex.weight_kg}kg</span>
                                    <button type="button" className="btn-ghost" onClick={() => removeExercise(i)}><X size={16} /></button>
                                </div>
                            ))}

                            <div className="form-grid" style={{ marginTop: '0.5rem' }}>
                                <div className="form-group">
                                    <label>Exercise Name</label>
                                    <input type="text" value={exForm.name} onChange={e => setExForm(f => ({ ...f, name: e.target.value }))} placeholder="Bench Press..." />
                                </div>
                                <div className="form-group">
                                    <label>Sets</label>
                                    <input type="number" value={exForm.sets} onChange={e => setExForm(f => ({ ...f, sets: +e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label>Reps</label>
                                    <input type="number" value={exForm.reps} onChange={e => setExForm(f => ({ ...f, reps: +e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label>Weight (kg)</label>
                                    <input type="number" step="0.5" value={exForm.weight_kg} onChange={e => setExForm(f => ({ ...f, weight_kg: +e.target.value }))} />
                                </div>
                            </div>
                            <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem' }} onClick={addExercise}>+ Add Exercise</button>

                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Save Workout</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

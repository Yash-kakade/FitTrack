import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { Trophy, TrendingUp, Plus } from 'lucide-react';
import { api } from '../services/api';

export default function GrowthTracker() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        weight_kg: '', body_fat_pct: '', chest_cm: '',
        waist_cm: '', arms_cm: '', thighs_cm: '', shoulders_cm: ''
    });

    const loadData = () => {
        api.getGrowth()
            .then(setData)
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => { loadData(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = {};
        Object.entries(form).forEach(([k, v]) => { if (v !== '') payload[k] = parseFloat(v); });
        payload.date = new Date().toISOString();
        try {
            await api.addMeasurement(payload);
            setShowForm(false);
            setForm({ weight_kg: '', body_fat_pct: '', chest_cm: '', waist_cm: '', arms_cm: '', thighs_cm: '', shoulders_cm: '' });
            loadData();
        } catch (err) { console.error(err); }
    };

    if (loading) return <div className="loading-container"><div className="loader"></div></div>;
    if (!data) return <div className="empty-state"><p>Unable to load growth data.</p></div>;

    const { measurements, personal_records } = data;

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false }, tooltip: {
                backgroundColor: 'rgba(17,24,39,0.95)', titleColor: '#f0f4f8',
                bodyColor: '#94a3b8', borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1, cornerRadius: 8, padding: 12,
            }
        },
        scales: {
            x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 11 } } },
            y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 11 } } }
        }
    };

    const labels = measurements.map(m => {
        const d = new Date(m.date);
        return d.toLocaleDateString('en', { month: 'short', day: 'numeric' });
    });

    const makeChart = (label, key, color) => ({
        labels,
        datasets: [{
            label, data: measurements.map(m => m[key]),
            borderColor: color, backgroundColor: color + '20',
            fill: true, tension: 0.4, pointRadius: 2, pointHoverRadius: 6,
            pointBackgroundColor: color, borderWidth: 2,
        }]
    });

    const topPRs = personal_records
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 10);

    return (
        <>
            <div className="workout-header">
                <div className="page-header" style={{ marginBottom: 0 }}>
                    <h1>📊 Growth Tracker</h1>
                    <p>Track your body measurements and personal records</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                    <Plus size={18} /> Add Measurement
                </button>
            </div>

            {/* Charts */}
            <div className="charts-grid">
                <div className="chart-card">
                    <div className="chart-header"><h3>⚖️ Weight Progress</h3></div>
                    <div className="chart-container">
                        <Line data={makeChart('Weight (kg)', 'weight_kg', '#00f0ff')} options={chartOptions} />
                    </div>
                </div>
                <div className="chart-card">
                    <div className="chart-header"><h3>📉 Body Fat %</h3></div>
                    <div className="chart-container">
                        <Line data={makeChart('Body Fat %', 'body_fat_pct', '#f59e0b')} options={chartOptions} />
                    </div>
                </div>
                <div className="chart-card">
                    <div className="chart-header"><h3>💪 Arms</h3></div>
                    <div className="chart-container">
                        <Line data={makeChart('Arms (cm)', 'arms_cm', '#7c3aed')} options={chartOptions} />
                    </div>
                </div>
                <div className="chart-card">
                    <div className="chart-header"><h3>📏 Chest</h3></div>
                    <div className="chart-container">
                        <Line data={makeChart('Chest (cm)', 'chest_cm', '#10b981')} options={chartOptions} />
                    </div>
                </div>
            </div>

            {/* Personal Records */}
            <div className="card" style={{ marginTop: '1.5rem' }}>
                <div className="card-header">
                    <h3><Trophy size={18} style={{ marginRight: 8, color: '#f59e0b' }} />Personal Records</h3>
                </div>
                <div className="pr-list">
                    {topPRs.map((pr, i) => (
                        <div className="pr-item" key={i}>
                            <span className="pr-name">{pr.exercise}</span>
                            <span className="pr-value">{pr.weight.toFixed(1)} kg × {pr.reps} reps</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Add Measurement Form Modal */}
            {showForm && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
                    <div className="modal">
                        <h2>Add Body Measurement</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                {[
                                    ['weight_kg', 'Weight (kg)'], ['body_fat_pct', 'Body Fat (%)'],
                                    ['chest_cm', 'Chest (cm)'], ['waist_cm', 'Waist (cm)'],
                                    ['arms_cm', 'Arms (cm)'], ['thighs_cm', 'Thighs (cm)'],
                                    ['shoulders_cm', 'Shoulders (cm)']
                                ].map(([key, label]) => (
                                    <div className="form-group" key={key}>
                                        <label>{label}</label>
                                        <input type="number" step="0.1" value={form[key]}
                                            onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                                            placeholder="0.0" />
                                    </div>
                                ))}
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

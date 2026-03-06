import { useState, useEffect } from 'react';
import { Line, Bar, Radar, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, PointElement,
    LineElement, BarElement, RadialLinearScale, ArcElement,
    Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Activity, Flame, TrendingUp, Zap, Clock, Dumbbell } from 'lucide-react';
import { api } from '../services/api';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, RadialLinearScale, ArcElement, Title, Tooltip, Legend, Filler
);

const chartDefaults = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: 'rgba(17, 24, 39, 0.95)',
            titleColor: '#f0f4f8',
            bodyColor: '#94a3b8',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            cornerRadius: 8,
            padding: 12,
        }
    },
    scales: {
        x: {
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#64748b', font: { size: 11 } }
        },
        y: {
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#64748b', font: { size: 11 } }
        }
    }
};

export default function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getDashboard()
            .then(setData)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="loading-container">
            <div className="loader"></div>
        </div>
    );

    if (!data) return <div className="empty-state"><p>Unable to load dashboard data.</p></div>;

    const { stats, weight_data, workout_frequency, body_radar, recent_workouts, workout_distribution } = data;

    // Weight chart
    const weightChart = {
        labels: weight_data.map(d => {
            const date = new Date(d.date);
            return date.toLocaleDateString('en', { month: 'short', day: 'numeric' });
        }),
        datasets: [{
            label: 'Weight (kg)',
            data: weight_data.map(d => d.weight),
            borderColor: '#00f0ff',
            backgroundColor: 'rgba(0, 240, 255, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 2,
            pointHoverRadius: 6,
            pointBackgroundColor: '#00f0ff',
            borderWidth: 2,
        }]
    };

    // Workout frequency chart
    const freqChart = {
        labels: workout_frequency.map(d => d.week.replace(/^\d{4}-/, '')),
        datasets: [{
            label: 'Workouts',
            data: workout_frequency.map(d => d.count),
            backgroundColor: 'rgba(124, 58, 237, 0.6)',
            borderColor: '#7c3aed',
            borderWidth: 1,
            borderRadius: 6,
            borderSkipped: false,
        }]
    };

    // Body radar chart
    const radarChart = body_radar ? {
        labels: ['Chest', 'Shoulders', 'Arms', 'Thighs', 'Waist'],
        datasets: [{
            label: 'Measurements (cm)',
            data: [body_radar.chest, body_radar.shoulders, body_radar.arms, body_radar.thighs, body_radar.waist],
            backgroundColor: 'rgba(0, 240, 255, 0.15)',
            borderColor: '#00f0ff',
            pointBackgroundColor: '#00f0ff',
            pointBorderColor: '#00f0ff',
            pointHoverBackgroundColor: '#fff',
            borderWidth: 2,
        }]
    } : null;

    // Workout distribution doughnut
    const distColors = {
        chest: '#ef4444', back: '#3b82f6', legs: '#10b981',
        shoulders: '#f59e0b', arms: '#7c3aed', cardio: '#ec4899'
    };

    const doughnutChart = {
        labels: Object.keys(workout_distribution).map(k => k.charAt(0).toUpperCase() + k.slice(1)),
        datasets: [{
            data: Object.values(workout_distribution),
            backgroundColor: Object.keys(workout_distribution).map(k => distColors[k] || '#64748b'),
            borderWidth: 0,
        }]
    };

    return (
        <>
            {/* Stat Cards */}
            <div className="stats-grid">
                <div className="stat-card cyan">
                    <div className="stat-icon"><Activity size={24} /></div>
                    <div className="stat-info">
                        <div className="stat-label">Total Workouts</div>
                        <div className="stat-value">{stats.total_workouts}</div>
                        <span className="stat-trend up">↑ This month</span>
                    </div>
                </div>
                <div className="stat-card orange">
                    <div className="stat-icon"><Flame size={24} /></div>
                    <div className="stat-info">
                        <div className="stat-label">Calories Burned</div>
                        <div className="stat-value">{(stats.total_calories / 1000).toFixed(1)}k</div>
                        <span className="stat-trend up">🔥 Keep going!</span>
                    </div>
                </div>
                <div className="stat-card green">
                    <div className="stat-icon"><TrendingUp size={24} /></div>
                    <div className="stat-info">
                        <div className="stat-label">Weight Change</div>
                        <div className="stat-value">{stats.weight_change > 0 ? '+' : ''}{stats.weight_change} kg</div>
                        <span className={`stat-trend ${stats.weight_change > 0 ? 'up' : 'down'}`}>
                            Since joining
                        </span>
                    </div>
                </div>
                <div className="stat-card pink">
                    <div className="stat-icon"><Zap size={24} /></div>
                    <div className="stat-info">
                        <div className="stat-label">Workout Streak</div>
                        <div className="stat-value">{stats.streak}</div>
                        <span className="stat-trend up">⚡ Days</span>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="charts-grid">
                <div className="chart-card">
                    <div className="chart-header">
                        <h3>📈 Weight Progress</h3>
                    </div>
                    <div className="chart-container">
                        <Line data={weightChart} options={chartDefaults} />
                    </div>
                </div>

                <div className="chart-card">
                    <div className="chart-header">
                        <h3>💪 Workout Frequency</h3>
                    </div>
                    <div className="chart-container">
                        <Bar data={freqChart} options={chartDefaults} />
                    </div>
                </div>

                {radarChart && (
                    <div className="chart-card">
                        <div className="chart-header">
                            <h3>📐 Body Measurements</h3>
                        </div>
                        <div className="chart-container">
                            <Radar data={radarChart} options={{
                                ...chartDefaults,
                                scales: {
                                    r: {
                                        grid: { color: 'rgba(255,255,255,0.08)' },
                                        angleLines: { color: 'rgba(255,255,255,0.08)' },
                                        ticks: { color: '#64748b', backdropColor: 'transparent', font: { size: 10 } },
                                        pointLabels: { color: '#94a3b8', font: { size: 12 } }
                                    }
                                }
                            }} />
                        </div>
                    </div>
                )}

                <div className="chart-card">
                    <div className="chart-header">
                        <h3>🎯 Workout Distribution</h3>
                    </div>
                    <div className="chart-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Doughnut data={doughnutChart} options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: {
                                    position: 'right',
                                    labels: { color: '#94a3b8', padding: 16, font: { size: 12 } }
                                }
                            },
                            cutout: '65%',
                        }} />
                    </div>
                </div>
            </div>

            {/* Recent Workouts */}
            <div className="card">
                <div className="card-header">
                    <h3>🕐 Recent Workouts</h3>
                </div>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Type</th>
                            <th>Duration</th>
                            <th>Calories</th>
                            <th>Exercises</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recent_workouts.map((w) => (
                            <tr key={w.id}>
                                <td>{new Date(w.date).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                                <td><span className={`workout-type-badge ${w.workout_type}`}>{w.workout_type}</span></td>
                                <td><Clock size={14} style={{ marginRight: 4, opacity: 0.5 }} />{w.duration_minutes} min</td>
                                <td><Flame size={14} style={{ marginRight: 4, opacity: 0.5 }} />{w.calories_burned} kcal</td>
                                <td><Dumbbell size={14} style={{ marginRight: 4, opacity: 0.5 }} />{w.exercises.length}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

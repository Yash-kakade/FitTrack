const API_BASE = '/api';

async function fetchJSON(url, options = {}) {
    const res = await fetch(`${API_BASE}${url}`, {
        headers: { 'Content-Type': 'application/json', ...options.headers },
        ...options,
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
}

export const api = {
    // Dashboard
    getDashboard: () => fetchJSON('/dashboard'),

    // Workouts
    getWorkouts: (page = 1, perPage = 20) =>
        fetchJSON(`/workouts?page=${page}&per_page=${perPage}`),
    addWorkout: (data) =>
        fetchJSON('/workouts', { method: 'POST', body: JSON.stringify(data) }),

    // Measurements
    getMeasurements: () => fetchJSON('/measurements'),
    addMeasurement: (data) =>
        fetchJSON('/measurements', { method: 'POST', body: JSON.stringify(data) }),

    // Growth
    getGrowth: () => fetchJSON('/growth'),

    // Member
    getMember: () => fetchJSON('/member'),

    // Diet Chat
    sendDietMessage: (message, history = []) =>
        fetchJSON('/diet/chat', {
            method: 'POST',
            body: JSON.stringify({ message, history }),
        }),

    // Diet Nutrition
    getNutrition: () => fetchJSON('/diet/nutrition'),
    logMeal: (data) =>
        fetchJSON('/diet/log-meal', { method: 'POST', body: JSON.stringify(data) }),
    logWater: (action = 'add') =>
        fetchJSON('/diet/water', { method: 'POST', body: JSON.stringify({ action }) }),
    resetDietLog: () =>
        fetchJSON('/diet/reset', { method: 'POST', body: JSON.stringify({}) }),
};

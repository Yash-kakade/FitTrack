import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import Workouts from './pages/Workouts';
import GrowthTracker from './pages/GrowthTracker';
import DietAdvisor from './pages/DietAdvisor';

function App() {
    return (
        <Layout>
            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/workouts" element={<Workouts />} />
                <Route path="/growth" element={<GrowthTracker />} />
                <Route path="/diet" element={<DietAdvisor />} />
            </Routes>
        </Layout>
    );
}

export default App;

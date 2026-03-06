import { useLocation } from 'react-router-dom';
import { Search, Bell } from 'lucide-react';

const pageTitles = {
    '/': { title: 'Dashboard', subtitle: 'Welcome back! Here\'s your fitness overview.' },
    '/workouts': { title: 'Workouts', subtitle: 'Track and log your training sessions.' },
    '/growth': { title: 'Growth Tracker', subtitle: 'Monitor your body measurements and PRs.' },
    '/diet': { title: 'Diet Advisor', subtitle: 'AI-powered nutrition guidance.' },
};

export default function Navbar() {
    const location = useLocation();
    const page = pageTitles[location.pathname] || pageTitles['/'];

    return (
        <header className="navbar">
            <div className="navbar-title">
                <h2>{page.title}</h2>
                <p>{page.subtitle}</p>
            </div>
            <div className="navbar-actions">
                <div className="navbar-search">
                    <Search className="search-icon" size={16} />
                    <input type="text" placeholder="Search..." />
                </div>
                <button className="icon-btn">
                    <Bell size={18} />
                    <span className="badge">3</span>
                </button>
            </div>
        </header>
    );
}

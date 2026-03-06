import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Dumbbell, TrendingUp, Bot, Zap } from 'lucide-react';
import { useGym } from '../../context/GymContext';

const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/workouts', icon: Dumbbell, label: 'Workouts' },
    { to: '/growth', icon: TrendingUp, label: 'Growth Tracker' },
    { to: '/diet', icon: Bot, label: 'Diet Advisor' },
];

export default function Sidebar() {
    const { member } = useGym();

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <div className="logo-icon">
                    <Zap size={20} color="#000" />
                </div>
                <h1>FitTrack Pro</h1>
            </div>

            <nav className="sidebar-nav">
                {navItems.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === '/'}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                        <Icon className="nav-icon" size={20} />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <div className="user-avatar">
                        {member?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="user-info">
                        <div className="user-name">{member?.name || 'Loading...'}</div>
                        <div className="user-role">Premium Member</div>
                    </div>
                </div>
            </div>
        </aside>
    );
}

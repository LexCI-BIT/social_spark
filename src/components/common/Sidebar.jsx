import React from 'react';
import {
    LayoutGrid,
    Clock,
    CheckCircle2,
    Send,
    Plus,
    LogOut,
    History
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useProjects } from '../../contexts/ProjectContext';
import { UserRole, ProjectStatus } from '../../models/Constants';

const Sidebar = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { projects, activeTab, setActiveTab } = useProjects();
    const isManager = user?.role === UserRole.MANAGER;

    const navItems = isManager ? [
        { id: 'all', label: 'All Projects', icon: LayoutGrid, count: projects.length, color: 'var(--accent)' },
        { id: 'review', label: 'In Review', icon: Clock, count: projects.filter(p => p.status === ProjectStatus.REVIEW).length, color: '#f59e0b' },
        { id: 'ready', label: 'Ready to Publish', icon: CheckCircle2, count: projects.filter(p => p.status === ProjectStatus.APPROVED).length, color: '#10b981' },
        { id: 'published', label: 'Published', icon: Send, count: projects.filter(p => p.status === ProjectStatus.PUBLISHED).length, color: '#6366f1' },
        { id: 'settings', label: 'Settings', icon: LayoutGrid, count: 0, color: 'var(--text-dim)', isLink: true },
    ] : [
        { id: 'assigned', label: 'All Assignments', icon: LayoutGrid, count: projects.length, color: '#6366f1' },
        { id: 'review', label: 'Under Review', icon: Clock, count: projects.filter(p => p.status === ProjectStatus.REVIEW).length, color: '#f59e0b' },
        { id: 'revision', label: 'Revisions', icon: History, count: projects.filter(p => p.status === ProjectStatus.REVISION).length, color: '#ef4444' },
        { id: 'completed', label: 'Completed Projects', icon: CheckCircle2, count: projects.filter(p => p.status === ProjectStatus.PUBLISHED || p.status === ProjectStatus.APPROVED).length, color: '#10b981' },
    ];

    const recentProjects = [...projects]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);

    const userColor = isManager ? 'var(--accent)' : user?.role === UserRole.VIDEO_EDITOR ? '#6366f1' : '#ec4899';

    return (
        <aside className="sidebar" style={{ background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(24px)', borderRight: '1px solid var(--glass-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '40px', padding: '0 8px' }}>
                <div style={{
                    width: '44px',
                    height: '44px',
                    background: `linear-gradient(135deg, ${userColor} 0%, ${userColor}dd 100%)`,
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '800',
                    color: 'white',
                    boxShadow: `0 4px 16px ${userColor}40`,
                    fontSize: '18px'
                }}>
                    {user?.name?.charAt(0) || 'U'}
                </div>
                <div style={{ overflow: 'hidden' }}>
                    <h4 style={{ fontSize: '16px', fontWeight: '800', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-main)', letterSpacing: '-0.3px' }}>{user?.name}</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {isManager ? 'Content Approval' : user?.role === UserRole.VIDEO_EDITOR ? 'Video Editor' : 'Thumbnail Editor'}
                    </p>
                </div>
            </div>

            <div style={{ marginBottom: '40px' }}>
                <p style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '16px', padding: '0 16px' }}>Dashboard</p>
                {navItems.map(item => (
                    <div
                        key={item.id}
                        className={`nav-item ${activeTab === item.id && !item.isLink ? 'active' : ''}`}
                        onClick={() => item.isLink ? navigate('/settings') : navigate(`/dashboard?tab=${item.id}`)}
                        style={{
                            margin: '4px 0',
                            borderRadius: '12px',
                            transition: 'all 0.2s ease',
                            border: activeTab === item.id ? `1px solid ${item.color}30` : '1px solid transparent'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ color: activeTab === item.id ? item.color : 'var(--text-dim)', transition: 'color 0.2s' }}>
                                <item.icon size={20} />
                            </div>
                            <span style={{ fontSize: '14px', fontWeight: activeTab === item.id ? '700' : '500' }}>{item.label}</span>
                        </div>
                        <span className="nav-count" style={{
                            background: activeTab === item.id ? item.color : 'var(--nav-hover)',
                            color: activeTab === item.id ? 'white' : 'var(--text-dim)',
                            minWidth: '22px',
                            height: '22px',
                            padding: '0 6px',
                            fontWeight: '800'
                        }}>{item.count}</span>
                    </div>
                ))}
            </div>

            <div style={{ marginBottom: 'auto' }}>
                <p style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '16px', padding: '0 16px' }}>Recent Activity</p>
                {recentProjects.length === 0 ? (
                    <p style={{ fontSize: '13px', color: 'var(--text-dim)', padding: '0 16px', fontStyle: 'italic' }}>No recent activity</p>
                ) : recentProjects.map(project => (
                    <div
                        key={project.id}
                        className="nav-item"
                        style={{ fontSize: '13px', margin: '2px 0' }}
                        onClick={() => navigate(`/projects/${project.id}`)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
                            <div style={{ color: 'var(--text-dim)' }}>
                                <History size={16} />
                            </div>
                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: '500' }}>{project.title}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '24px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div className="nav-item" onClick={logout} style={{ color: 'var(--error)', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <LogOut size={20} />
                        <span style={{ fontSize: '14px', fontWeight: '700' }}>Sign Out</span>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;

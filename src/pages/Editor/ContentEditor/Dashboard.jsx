import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Type,
    Clock,
    AlertCircle,
    Files,
    CheckCircle2,
    ChevronRight,
    Sparkles,
    Layout
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProjects } from '../../../contexts/ProjectContext';
import { ProjectStatus } from '../../../models/Constants';

const ContentEditorDashboard = () => {
    const navigate = useNavigate();
    const { projects, loading, activeTab, setActiveTab } = useProjects();

    const stats = [
        { id: 'assigned', label: 'Assigned Content', value: projects.length, icon: Files, color: '#6366f1', gradient: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)' },
        { id: 'review', label: 'In Review', value: projects.filter(p => p.status === ProjectStatus.REVIEW).length, icon: Clock, color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)' },
        { id: 'revision', label: 'Needs Revision', value: projects.filter(p => p.status === ProjectStatus.REVISION).length, icon: AlertCircle, color: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)' },
        { id: 'completed', label: 'Completed', value: projects.filter(p => p.status === ProjectStatus.PUBLISHED || p.status === ProjectStatus.APPROVED).length, icon: CheckCircle2, color: '#10b981', gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
    ];

    const filteredProjects = projects.filter(p => {
        if (!p || typeof p !== 'object' || Array.isArray(p)) return false;
        if (activeTab === 'assigned') return true;
        if (activeTab === 'review') return p.status === ProjectStatus.REVIEW;
        if (activeTab === 'revision') return p.status === ProjectStatus.REVISION;
        if (activeTab === 'completed') return p.status === ProjectStatus.PUBLISHED || p.status === ProjectStatus.APPROVED;
        return true;
    });

    if (loading) return (
        <div style={{ height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)' }}>
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
                <Layout size={40} />
            </motion.div>
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <header style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <div style={{ padding: '8px', borderRadius: '10px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Sparkles size={20} color="var(--primary)" />
                        </div>
                        <h1 style={{ fontSize: '32px', fontWeight: '800', letterSpacing: '-0.5px' }}>Content Workshop</h1>
                    </div>
                    <p style={{ color: 'var(--text-dim)', fontSize: '16px' }}>Craft compelling titles and captions for your projects.</p>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '48px' }}>
                {stats.map((stat, idx) => (
                    <motion.div
                        key={stat.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="glass-card"
                        style={{
                            padding: '24px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            cursor: 'pointer',
                            border: activeTab === stat.id ? `2px solid ${stat.color}` : '1px solid var(--glass-border)',
                            background: activeTab === stat.id ? `rgba(255,255,255,0.03)` : 'var(--glass-bg)',
                            boxShadow: activeTab === stat.id ? `0 8px 32px -8px ${stat.color}40` : 'none',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                        onClick={() => setActiveTab(stat.id)}
                        whileHover={{ y: -4, background: 'rgba(255,255,255,0.05)' }}
                    >
                        <div>
                            <p style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-dim)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</p>
                            <h3 style={{ fontSize: '36px', fontWeight: '800', fontFamily: 'Inter, sans-serif' }}>{stat.value}</h3>
                        </div>
                        <div style={{ padding: '12px', borderRadius: '14px', background: stat.gradient, boxShadow: `0 4px 12px ${stat.color}40` }}>
                            <stat.icon size={22} color="white" />
                        </div>
                    </motion.div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
                <AnimatePresence mode="popLayout">
                    {filteredProjects.length === 0 ? (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="glass-card"
                            style={{ gridColumn: '1/-1', padding: '100px', textAlign: 'center', background: 'rgba(255,255,255,0.01)' }}
                        >
                            <div style={{ display: 'inline-flex', padding: '24px', borderRadius: '24px', background: 'var(--nav-hover)', marginBottom: '24px' }}>
                                <Clock size={48} color="var(--text-dim)" strokeWidth={1.5} />
                            </div>
                            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '12px' }}>No content projects</h3>
                            <p style={{ color: 'var(--text-dim)', fontSize: '15px', maxWidth: '400px', margin: '0 auto' }}>You have no content tasks in the "{activeTab}" category. New assignments will appear here.</p>
                        </motion.div>
                    ) : filteredProjects.map((project, idx) => (
                        <motion.div
                            key={project.id || `project-${idx}`}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.3 }}
                            className="glass-card"
                            style={{
                                padding: '28px',
                                position: 'relative',
                                cursor: 'pointer',
                                border: '1px solid var(--glass-border)',
                                overflow: 'hidden'
                            }}
                            onClick={() => navigate(`/projects/${project.id}`)}
                            whileHover={{ y: -8, border: '1px solid rgba(255,255,255,0.2)', boxShadow: '0 20px 40px -20px rgba(0,0,0,0.5)' }}
                        >
                            <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--primary)' }}></div>

                            <div style={{ display: 'flex', gap: '20px', marginBottom: '28px' }}>
                                <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'var(--nav-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset 0 0 12px rgba(255,255,255,0.05)' }}>
                                    <Type size={28} color="var(--primary)" />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                        <h3 style={{ fontSize: '19px', fontWeight: '700', letterSpacing: '-0.3px' }}>{project.title}</h3>
                                        <span className={`badge badge-${(project.status || 'pending').toLowerCase()}`} style={{ padding: '6px 12px', fontSize: '11px', fontWeight: '800' }}>
                                            {project.status?.toUpperCase() || 'PENDING'}
                                        </span>
                                    </div>
                                    <p style={{ fontSize: '14px', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary)' }}></span>
                                        {project.platform} Content Creation
                                    </p>
                                </div>
                            </div>

                            {project.feedback && project.status === ProjectStatus.REVISION && (
                                <div style={{ marginBottom: '28px', padding: '20px', background: 'rgba(239, 68, 68, 0.03)', borderRadius: '14px', border: '1px solid rgba(239, 68, 68, 0.1)', borderLeft: '4px solid var(--error)' }}>
                                    <p style={{ fontSize: '12px', color: 'var(--error)', fontWeight: '800', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em' }}>Revision Feedback</p>
                                    <p style={{ fontSize: '14px', lineHeight: '1.6', color: 'rgba(255,255,255,0.9)' }}>{project.feedback}</p>
                                </div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '20px', borderTop: '1px solid var(--glass-border)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--nav-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                                        <Clock size={12} />
                                    </div>
                                    <p style={{ fontSize: '12px', color: 'var(--text-dim)', fontWeight: '600' }}>
                                        Assigned {new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </p>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontSize: '14px', fontWeight: '700' }}>
                                    Open Project <ChevronRight size={18} />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default ContentEditorDashboard;

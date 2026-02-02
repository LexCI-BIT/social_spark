import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Plus,
    Video,
    Clock,
    CheckCircle2,
    Send,
    ChevronRight,
    Files,
    Youtube,
    Instagram,
    X,
    Trash2,
    Users
} from 'lucide-react';
import { useProjects } from '../../contexts/ProjectContext';
import { ProjectStatus, UserRole } from '../../models/Constants';
import { api } from '../../services/api';

import NewProjectModal from './components/NewProjectModal';
import ProjectCard from './components/ProjectCard';

const ManagerDashboard = () => {
    const navigate = useNavigate();
    const { projects, loading, activeTab, setActiveTab, refreshProjects } = useProjects();
    const [showModal, setShowModal] = useState(false);
    const [users, setUsers] = useState([]);
    const [newProject, setNewProject] = useState({
        title: '',
        description: '',
        platforms: [],
        videoEditorId: '',
        thumbnailEditorId: '',
        contentEditorId: ''
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        const res = await api.getUsers();
        if (res.success) {
            setUsers(res.data);
        }
    };

    const [platformError, setPlatformError] = useState(false);

    const handleCreateProject = async (e) => {
        e.preventDefault();

        if (newProject.platforms.length === 0) {
            setPlatformError(true);
            return;
        }

        setPlatformError(false);
        const res = await api.createProject(newProject);
        if (res.success) {
            refreshProjects();
            setShowModal(false);
            setNewProject({
                title: '',
                description: '',
                platforms: [],
                videoEditorId: '',
                thumbnailEditorId: '',
                contentEditorId: ''
            });
        }
    };

    const togglePlatform = (p) => {
        setPlatformError(false);
        const platforms = newProject.platforms.includes(p)
            ? newProject.platforms.filter(x => x !== p)
            : [...newProject.platforms, p];
        setNewProject({ ...newProject, platforms });
    };

    const handleDeleteProject = async (e, projectId) => {
        e.stopPropagation(); // Prevent navigating to detail
        if (window.confirm('Are you sure you want to delete this project?')) {
            const res = await api.deleteProject(projectId);
            if (res.success) {
                refreshProjects();
            }
        }
    };

    const [isPublishing, setIsPublishing] = useState(false);

    const handleBulkPublish = async () => {
        const readyProjects = projects.filter(p => p.status === ProjectStatus.APPROVED);
        if (readyProjects.length === 0) return;

        if (window.confirm(`Are you sure you want to publish all ${readyProjects.length} ready projects?`)) {
            setIsPublishing(true);
            for (const p of readyProjects) {
                await api.publishProject(p.id);
            }
            await refreshProjects();
            setIsPublishing(false);
        }
    };

    const stats = [
        { id: 'all', label: 'Total Projects', value: projects.length, icon: Files, color: '#6366f1', bg: 'rgba(99, 102, 241, 0.1)' },
        { id: 'review', label: 'In Review', value: projects.filter(p => p.status === ProjectStatus.REVIEW).length, icon: Clock, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
        { id: 'ready', label: 'Ready to Publish', value: projects.filter(p => p.status === ProjectStatus.APPROVED).length, icon: CheckCircle2, color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
        { id: 'published', label: 'Published', value: projects.filter(p => p.status === ProjectStatus.PUBLISHED).length, icon: Send, color: '#6366f1', bg: 'rgba(99, 102, 241, 0.1)' },
    ];

    const filteredProjects = projects.filter(p => {
        if (!p || typeof p !== 'object' || Array.isArray(p)) return false;
        if (activeTab === 'all') return true;
        if (activeTab === 'review') return p.status === ProjectStatus.REVIEW;
        if (activeTab === 'ready') return p.status === ProjectStatus.APPROVED;
        if (activeTab === 'published') return p.status === ProjectStatus.PUBLISHED;
        return true;
    });

    const platformOptions = [
        { id: 'YT', name: 'YouTube', icon: Youtube, color: '#ef4444' },
        { id: 'IG', name: 'Instagram', icon: Instagram, color: '#ec4899', isUpcoming: true },
    ];

    if (loading) return <div style={{ color: 'var(--text-dim)', textAlign: 'center', padding: '100px' }}>Loading workspace...</div>;

    return (
        <div>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <div>
                    <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '8px' }}>
                        {activeTab === 'all' && 'Projects Dashboard'}
                        {activeTab === 'review' && 'Review Content'}
                        {activeTab === 'ready' && 'Ready to Publish'}
                        {activeTab === 'published' && 'Published Content'}
                    </h1>
                    <p style={{ color: 'var(--text-dim)', fontSize: '15px' }}>
                        {activeTab === 'all' && 'Manage your content pipeline and approvals'}
                        {activeTab === 'review' && 'Content awaiting your final sign-off'}
                        {activeTab === 'ready' && 'Approved content for distribution'}
                        {activeTab === 'published' && 'History of successfully completed projects'}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    {projects.some(p => p.status === ProjectStatus.APPROVED) && (
                        <button
                            className="btn btn-primary"
                            onClick={handleBulkPublish}
                            disabled={isPublishing}
                            style={{ background: 'var(--accent)', boxShadow: '0 0 15px -5px var(--accent)' }}
                        >
                            {isPublishing ? (
                                <><Clock size={18} className="spin" /> Publishing...</>
                            ) : (
                                <><Send size={18} /> Publish Ready ({projects.filter(p => p.status === ProjectStatus.APPROVED).length})</>
                            )}
                        </button>
                    )}
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Plus size={18} /> New Project
                    </button>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '40px' }}>
                {stats.map((stat) => (
                    <div
                        key={stat.id}
                        className="glass-card"
                        style={{
                            padding: '24px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            cursor: 'pointer',
                            border: activeTab === stat.id ? `1px solid ${stat.color}` : '1px solid var(--glass-border)',
                            boxShadow: activeTab === stat.id ? `0 0 20px -10px ${stat.color}` : 'none'
                        }}
                        onClick={() => setActiveTab(stat.id)}
                    >
                        <div>
                            <p style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-dim)', marginBottom: '8px', textTransform: 'uppercase' }}>{stat.label}</p>
                            <h3 style={{ fontSize: '28px', fontWeight: '800' }}>{stat.value}</h3>
                        </div>
                        <div style={{ padding: '10px', borderRadius: '12px', background: stat.bg }}>
                            <stat.icon size={20} color={stat.color} />
                        </div>
                    </div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
                {filteredProjects.length === 0 ? (
                    <div className="glass-card" style={{ gridColumn: '1/-1', padding: '80px', textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', padding: '20px', borderRadius: '50%', background: 'var(--nav-hover)', marginBottom: '20px' }}>
                            <Files size={40} color="var(--text-dim)" />
                        </div>
                        <h3 style={{ marginBottom: '8px' }}>No projects found</h3>
                        <p style={{ color: 'var(--text-dim)', fontSize: '14px' }}>There are no projects currently in "{activeTab}" state.</p>
                    </div>
                ) : filteredProjects.map((project, idx) => (
                    <ProjectCard
                        key={project.id || `project-${idx}`}
                        project={project}
                        idx={idx}
                        users={users}
                        handleDeleteProject={handleDeleteProject}
                    />
                ))}
            </div>

            <NewProjectModal
                showModal={showModal}
                setShowModal={setShowModal}
                newProject={newProject}
                setNewProject={setNewProject}
                handleCreateProject={handleCreateProject}
                platformOptions={platformOptions}
                togglePlatform={togglePlatform}
                platformError={platformError}
                users={users}
                projects={projects}
            />
        </div>
    );
};


export default ManagerDashboard;

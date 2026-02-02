import React from 'react';
import { X, Users, CheckCircle2 } from 'lucide-react';
import { UserRole } from '../../../models/Constants';

const NewProjectModal = ({
    showModal,
    setShowModal,
    newProject,
    setNewProject,
    handleCreateProject,
    platformOptions,
    togglePlatform,
    platformError,
    users,
    projects
}) => {
    if (!showModal) return null;

    const getActiveCount = (userId) => {
        return (projects || []).filter(p =>
            (p.videoEditorId === userId || p.thumbnailEditorId === userId || p.contentEditorId === userId) &&
            p.status !== 'approved' &&
            p.status !== 'published'
        ).length;
    };

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
            <div className="glass-card animate-fade-in" style={{ width: '600px', padding: '32px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
                <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: '24px', right: '24px', background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}>
                    <X size={20} />
                </button>
                <h2 style={{ marginBottom: '8px' }}>Create New Project</h2>
                <p style={{ color: 'var(--text-dim)', fontSize: '14px', marginBottom: '24px' }}>Set up a new content project. Your team can then submit video, thumbnail, and copy for approval.</p>

                <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Project Name <span style={{ color: 'var(--error)' }}>*</span></label>
                        <input type="text" className="input-field" required placeholder="e.g. sample" value={newProject.title} onChange={e => setNewProject({ ...newProject, title: e.target.value })} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Description <span style={{ color: 'var(--error)' }}>*</span></label>
                        <textarea className="input-field" required placeholder="Project description (mandatory)..." rows={3} style={{ resize: 'none' }} value={newProject.description} onChange={e => setNewProject({ ...newProject, description: e.target.value })} />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '12px', fontSize: '13px', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Target Platforms <span style={{ color: 'var(--error)' }}>*</span></label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                            {platformOptions.map(opt => {
                                const isSelected = newProject.platforms.includes(opt.id);
                                const isUpcoming = opt.isUpcoming;
                                return (
                                    <div
                                        key={opt.id}
                                        onClick={() => !isUpcoming && togglePlatform(opt.id)}
                                        style={{
                                            padding: '12px 16px',
                                            borderRadius: '12px',
                                            background: isSelected ? `${opt.color}15` : 'var(--nav-hover)',
                                            border: `1px solid ${isSelected ? opt.color : (platformError ? 'var(--error)' : 'var(--glass-border)')}`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            cursor: isUpcoming ? 'not-allowed' : 'pointer',
                                            position: 'relative',
                                            opacity: isUpcoming ? 0.6 : 1,
                                            filter: isUpcoming ? 'grayscale(100%)' : 'none'
                                        }}
                                    >
                                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: isSelected ? `${opt.color}20` : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <opt.icon size={16} color={isSelected ? opt.color : 'var(--text-dim)'} />
                                        </div>
                                        <span style={{ fontSize: '14px', fontWeight: '600' }}>{opt.name}</span>
                                        {isUpcoming && (
                                            <span style={{ fontSize: '10px', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px', marginLeft: 'auto', border: '1px solid var(--glass-border)' }}>Upcoming</span>
                                        )}
                                        {isSelected && (
                                            <div style={{ position: 'absolute', top: '-6px', right: '-6px', background: 'var(--accent)', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <CheckCircle2 size={12} color="white" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        {platformError && (
                            <p style={{ color: 'var(--error)', fontSize: '12px', marginTop: '8px', fontWeight: '600' }}>Please select at least one platform.</p>
                        )}
                    </div>

                    <div style={{ paddingTop: '20px', borderTop: '1px solid var(--glass-border)' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase' }}>
                            <Users size={16} /> Assign Team <span style={{ color: 'var(--error)' }}>*</span>
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', fontWeight: '600', color: 'var(--text-dim)' }}>Video Editor</label>
                                <select
                                    className="input-field"
                                    value={newProject.videoEditorId}
                                    onChange={e => setNewProject({ ...newProject, videoEditorId: e.target.value })}
                                    required
                                >
                                    <option value="" disabled>Select Editor</option>
                                    {users.filter(u => u.role === UserRole.VIDEO_EDITOR).map(u => (
                                        <option key={u.id} value={u.id} style={{ color: 'black' }}>
                                            {u.name} ({getActiveCount(u.id)} active)
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', fontWeight: '600', color: 'var(--text-dim)' }}>Thumbnail Editor</label>
                                <select
                                    className="input-field"
                                    value={newProject.thumbnailEditorId}
                                    onChange={e => setNewProject({ ...newProject, thumbnailEditorId: e.target.value })}
                                    required
                                >
                                    <option value="" disabled>Select Editor</option>
                                    {users.filter(u => u.role === UserRole.THUMBNAIL_EDITOR).map(u => (
                                        <option key={u.id} value={u.id} style={{ color: 'black' }}>
                                            {u.name} ({getActiveCount(u.id)} active)
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', fontWeight: '600', color: 'var(--text-dim)' }}>Content Editor</label>
                                <select
                                    className="input-field"
                                    value={newProject.contentEditorId}
                                    onChange={e => setNewProject({ ...newProject, contentEditorId: e.target.value })}
                                    required
                                >
                                    <option value="" disabled>Select Editor</option>
                                    {users.filter(u => u.role === UserRole.CONTENT_EDITOR).map(u => (
                                        <option key={u.id} value={u.id} style={{ color: 'black' }}>
                                            {u.name} ({getActiveCount(u.id)} active)
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', marginTop: '12px', justifyContent: 'flex-end' }}>
                        <button type="button" onClick={() => setShowModal(false)} className="btn btn-ghost" style={{ padding: '12px 24px' }}>Cancel</button>
                        <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px' }}>
                            Create Project
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewProjectModal;

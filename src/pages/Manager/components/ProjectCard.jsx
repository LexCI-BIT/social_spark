import React from 'react';
import { Video, Trash2, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ProjectCard = ({ project, idx, users, handleDeleteProject }) => {
    const navigate = useNavigate();

    return (
        <div
            className="glass-card animate-fade-in"
            style={{ padding: '24px', cursor: 'pointer', transition: 'transform 0.2s' }}
            onClick={() => navigate(`/projects/${project.id}`)}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
            <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--nav-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Video size={24} color="var(--primary)" />
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <h3 style={{ fontSize: '17px', fontWeight: '700' }}>{project.title}</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <button
                                className="btn btn-ghost"
                                style={{ padding: '6px', color: 'var(--error)' }}
                                onClick={(e) => handleDeleteProject(e, project.id)}
                                title="Delete Project"
                            >
                                <Trash2 size={16} />
                            </button>
                            <ChevronRight size={18} color="var(--text-dim)" />
                        </div>
                    </div>
                    <p style={{
                        fontSize: '13px',
                        color: 'var(--text-dim)',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        lineHeight: '1.5',
                        maxHeight: '39px'
                    }}>
                        {project.description || 'No description provided.'}
                    </p>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {project.platforms?.map(p => (
                        <span key={p} className="platform-tag">{p}</span>
                    ))}
                </div>
                <span className={`badge badge-${(project.status || 'pending').toLowerCase()}`}>{project.status || 'Pending'}</span>
            </div>

            <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--nav-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>V</div>
                    <span style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Video: </span>
                    <span style={{ fontSize: '12px', fontWeight: '600' }}>
                        {users.find(u => u.id === project.videoEditorId)?.name || 'Unassigned'}
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--nav-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>T</div>
                    <span style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Thumb: </span>
                    <span style={{ fontSize: '12px', fontWeight: '600' }}>
                        {users.find(u => u.id === project.thumbnailEditorId)?.name || 'Unassigned'}
                    </span>
                </div>
            </div>

            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: 'var(--text-dim)', fontWeight: '700' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: project.items?.video?.status === 'approved' ? 'var(--accent)' : 'var(--warning)' }}></div>
                        Video
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: project.items?.thumbnail?.status === 'approved' ? 'var(--accent)' : 'var(--warning)' }}></div>
                        Thumbnail
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: project.items?.copy?.status === 'approved' ? 'var(--accent)' : 'var(--warning)' }}></div>
                        Copy
                    </span>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                    {new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
            </div>
        </div>
    );
};

export default ProjectCard;

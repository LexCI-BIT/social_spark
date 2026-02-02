import React, { useEffect, useState } from 'react';
import {
    ArrowLeft,
    Video,
    Type,
    Check,
    Clock,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Download,
    ExternalLink,
    Youtube
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../services/api';
import { ProjectStatus, ItemStatus } from '../../models/Constants';

const ReviewCard = ({ title, type, item, icon: Icon, color, handleAction, isActionLoading }) => {
    const safeItem = item || { status: ItemStatus.AWAITING, version: 0 };
    const [feedback, setFeedback] = useState('');
    const [showRejectInput, setShowRejectInput] = useState(false);

    const onApprove = () => handleAction(type, ItemStatus.APPROVED);
    const onReject = () => {
        if (!feedback) return;
        handleAction(type, ItemStatus.REVISION, feedback);
        setShowRejectInput(false);
        setFeedback('');
    };

    return (
        <div className="glass-card" style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ padding: '10px', borderRadius: '12px', background: `${color}15`, border: `1px solid ${color}30` }}>
                        <Icon size={20} color={color} />
                    </div>
                    <div>
                        <h4 style={{ fontWeight: '700', fontSize: '16px' }}>{title}</h4>
                        <div style={{ marginTop: '4px' }}>
                            {safeItem.status === ItemStatus.APPROVED && <span className="badge badge-approved">Approved</span>}
                            {safeItem.status === ItemStatus.REVIEW && <span className="badge badge-review">Ready for Review</span>}
                            {safeItem.status === ItemStatus.REVISION && <span className="badge badge-revision">Revision Requested</span>}
                            {safeItem.status === ItemStatus.AWAITING && <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Awaiting Submission</span>}
                        </div>
                    </div>
                </div>
                {safeItem.version > 0 && (
                    <span style={{ fontSize: '11px', background: 'var(--nav-hover)', padding: '4px 8px', borderRadius: '6px', fontWeight: '700' }}>V{safeItem.version}</span>
                )}
            </div>

            <div style={{
                flex: 1,
                minHeight: '200px',
                background: 'rgba(0,0,0,0.2)',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                position: 'relative'
            }}>
                {safeItem.url || safeItem.content ? (
                    type === 'video' ? (
                        <video src={safeItem.url} controls style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    ) : type === 'copy' ? (
                        <div style={{ padding: '20px', width: '100%', height: '100%', overflowY: 'auto', fontSize: '14px', lineHeight: '1.6' }}>
                            {safeItem.content || safeItem.url}
                        </div>
                    ) : (
                        <img src={safeItem.url} alt="Thumbnail review" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    )
                ) : (
                    <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>
                        <Clock size={32} style={{ marginBottom: '8px', opacity: 0.5 }} />
                        <p style={{ fontSize: '13px' }}>No content yet</p>
                    </div>
                )}
            </div>

            {safeItem.status === ItemStatus.REVIEW && !showRejectInput && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <button
                        className="btn btn-ghost"
                        onClick={() => setShowRejectInput(true)}
                        style={{ color: 'var(--error)', borderColor: 'var(--error)' }}
                        disabled={isActionLoading}
                    >
                        <XCircle size={16} /> Request Revision
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={onApprove}
                        style={{ background: 'var(--accent)' }}
                        disabled={isActionLoading}
                    >
                        <CheckCircle2 size={16} /> Approve
                    </button>
                </div>
            )}

            {showRejectInput && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <textarea
                        className="input-field"
                        placeholder="Provide feedback on what needs to change..."
                        rows={3}
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        style={{ marginBottom: '12px', fontSize: '13px' }}
                        autoFocus
                    />
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                        <button className="btn btn-ghost" onClick={() => setShowRejectInput(false)} style={{ padding: '8px 16px' }}>Cancel</button>
                        <button
                            className="btn btn-primary"
                            style={{ background: 'var(--error)', padding: '8px 16px' }}
                            onClick={onReject}
                            disabled={!feedback}
                        >
                            Submit Revision
                        </button>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

const ManagerProjectDetail = ({ onBack }) => {
    const { id: projectId } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        if (projectId) fetchProject();
    }, [projectId]);

    const fetchProject = async () => {
        const res = await api.getProjects();
        if (res.success) {
            const found = res.data.find(p => p.id === projectId);
            setProject(found);
        }
        setLoading(false);
    };

    const handleItemAction = async (type, status, feedback = null) => {
        setActionLoading(true);
        const res = await api.updateItemStatus(projectId, type, status, feedback);
        if (res.success) {
            await fetchProject();
        }
        setActionLoading(false);
    };

    const handlePublish = async () => {
        if (!window.confirm('Publish project?')) return;
        setActionLoading(true);
        const res = await api.publishProject(projectId);
        if (res.success) {
            if (res.warning) {
                alert(res.warning);
            }
            fetchProject();
        } else {
            alert('Publishing failed: ' + res.error);
        }
        setActionLoading(false);
    };

    if (loading) return <div>Loading...</div>;
    if (!project) return <div>Project not found</div>;

    const items = project.items || {};

    return (
        <div style={{ padding: '40px', maxWidth: '1400px', margin: '0 auto' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <button onClick={onBack} className="btn btn-ghost" style={{ padding: '10px' }}>
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 style={{ fontSize: '32px', fontWeight: '800' }}>{project.title}</h1>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                            {project.platforms?.map(p => <span key={p} className="platform-tag">{p}</span>)}
                            <span className={`badge badge-${(project.status || 'pending').toLowerCase()}`}>{project.status}</span>
                        </div>
                    </div>
                </div>
                {project.status === ProjectStatus.APPROVED && (
                    <button onClick={handlePublish} disabled={actionLoading} className="btn btn-primary" style={{ background: '#6366f1' }}>
                        {actionLoading ? 'Publishing...' : 'Publish Project'}
                    </button>
                )}
                {project.status === ProjectStatus.PUBLISHED && project.youtube?.url && (
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <a href={project.youtube.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ background: '#FF0000', display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <Youtube size={18} /> Watch on YouTube
                        </a>
                        <button onClick={handlePublish} disabled={actionLoading} className="btn btn-ghost" style={{ border: '1px solid var(--glass-border)' }}>
                            {actionLoading ? 'Republishing...' : 'Republish'}
                        </button>
                    </div>
                )}
            </header>

            <div style={{ display: 'flex', gap: '24px', overflowX: 'auto', paddingBottom: '20px' }}>
                <ReviewCard
                    title="Video Content"
                    type="video"
                    item={items.video}
                    icon={Video}
                    color="#6366f1"
                    handleAction={handleItemAction}
                    isActionLoading={actionLoading}
                />
                <ReviewCard
                    title="Thumbnail"
                    type="thumbnail"
                    item={items.thumbnail}
                    icon={ExternalLink}
                    color="#ec4899"
                    handleAction={handleItemAction}
                    isActionLoading={actionLoading}
                />
                <ReviewCard
                    title="Post Copy"
                    type="copy"
                    item={items.copy}
                    icon={Type}
                    color="#10b981"
                    handleAction={handleItemAction}
                    isActionLoading={actionLoading}
                />
            </div>
        </div>
    );
};

export default ManagerProjectDetail;

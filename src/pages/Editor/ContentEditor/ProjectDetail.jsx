import React, { useEffect, useState } from 'react';
import {
    ArrowLeft,
    Type,
    Check,
    Clock,
    AlertCircle,
    CheckCircle2,
    FileVideo,
    Save,
    Sparkles
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../../services/api';
import { ProjectStatus, ItemStatus } from '../../../models/Constants';

import SubmissionCard from '../components/SubmissionCard';
import CaptionModal from '../components/CaptionModal';


const ContentEditorProjectDetail = ({ onBack }) => {
    const { id: projectId } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [localCopy, setLocalCopy] = useState('');
    const [localTitle, setLocalTitle] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [uploadingType, setUploadingType] = useState(null);
    const [isCaptionModalOpen, setIsCaptionModalOpen] = useState(false);

    useEffect(() => {
        if (projectId) fetchProject();
    }, [projectId]);

    const fetchProject = async () => {
        const res = await api.getProjects();
        if (res.success) {
            const found = res.data.find(p => p.id === projectId);
            setProject(found);
            if (found && found.items?.copy) {
                setLocalCopy(found.items.copy.content || '');
                setLocalTitle(found.items.copy.title || '');
            }
        }
        setLoading(false);
    };

    const handleSimulatedUpload = async (type) => {
        setUploadingType(type);
        if (type === 'copy') setIsSaving(true);

        const data = {
            content: localCopy,
            title: localTitle
        };
        await new Promise(r => setTimeout(r, 800));

        const res = await api.submitItem(projectId, type, data);
        if (res.success) {
            fetchProject();
            if (type === 'copy') setIsCaptionModalOpen(false);
        }

        setUploadingType(null);
        setIsSaving(false);
    };

    if (loading) return (
        <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 2 }}>
                <Sparkles size={40} color="var(--primary)" />
            </motion.div>
        </div>
    );
    if (!project) return <div style={{ padding: '40px' }}>Project not found.</div>;

    const items = project.items || {
        video: { status: ItemStatus.AWAITING, url: null },
        copy: { status: ItemStatus.AWAITING }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ padding: '48px 40px', maxWidth: '1400px', margin: '0 auto' }}
        >
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '48px' }}>
                <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
                    <motion.button
                        whileHover={{ x: -4 }}
                        onClick={onBack}
                        className="btn btn-ghost"
                        style={{ padding: '10px', background: 'var(--nav-hover)', borderRadius: '12px' }}
                    >
                        <ArrowLeft size={20} />
                    </motion.button>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <h1 style={{ fontSize: '36px', fontWeight: '800', letterSpacing: '-0.8px' }}>{project.title}</h1>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                {project.platforms?.map(p => (
                                    <span key={p} className="platform-tag" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: '800' }}>{p}</span>
                                ))}
                            </div>
                        </div>
                        <p style={{ fontSize: '16px', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            Content Assignment • Created {new Date(project.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>
                    </div>
                </div>
                <motion.div
                    layout
                    style={{
                        background: project.status === ProjectStatus.PUBLISHED || project.status === ProjectStatus.APPROVED ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                        color: project.status === ProjectStatus.PUBLISHED || project.status === ProjectStatus.APPROVED ? '#10b981' : '#f59e0b',
                        padding: '10px 24px',
                        borderRadius: '16px',
                        border: `1px solid ${project.status === ProjectStatus.PUBLISHED || project.status === ProjectStatus.APPROVED ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        fontSize: '15px',
                        fontWeight: '800',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                >
                    {project.status === ProjectStatus.PUBLISHED || project.status === ProjectStatus.APPROVED ? (
                        <><CheckCircle2 size={18} /> PROJECT COMPLETED</>
                    ) : (
                        <><Clock size={18} /> {project.status === ProjectStatus.REVIEW ? 'CURRENTLY IN REVIEW' : 'WAITING FOR SUBMISSIONS'}</>
                    )}
                </motion.div>
            </header>

            <div style={{ display: 'flex', gap: '32px', alignItems: 'stretch' }}>
                <div style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '32px' }}>
                    <SubmissionCard
                        title="Post Content"
                        type="copy"
                        item={items.copy}
                        icon={Type}
                        color="#10b981"
                        localCopy={localCopy}
                        setLocalCopy={setLocalCopy}
                        uploadingType={uploadingType}
                        isSaving={isSaving}
                        handleSimulatedUpload={handleSimulatedUpload}
                        onOpenCaptionModal={() => setIsCaptionModalOpen(true)}
                    />
                </div>

                {items.video?.url && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-card"
                        style={{ flex: '1', padding: '32px', display: 'flex', flexDirection: 'column', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.01)', boxShadow: '0 20px 40px -20px rgba(0,0,0,0.3)', borderRadius: '24px' }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                            <div style={{ padding: '12px', borderRadius: '14px', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                                <FileVideo size={24} color="#6366f1" />
                            </div>
                            <div>
                                <h4 style={{ fontWeight: '800', fontSize: '18px', letterSpacing: '-0.4px' }}>Reference Video</h4>
                                <span style={{ fontSize: '10px', color: '#6366f1', fontWeight: '900', letterSpacing: '0.1em', background: 'rgba(99, 102, 241, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>APPROVED CONTENT</span>
                            </div>
                        </div>
                        <div style={{
                            aspectRatio: '16/9',
                            background: '#000',
                            borderRadius: '20px',
                            overflow: 'hidden',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                            border: '1px solid rgba(255,255,255,0.05)',
                            position: 'relative'
                        }}>
                            <video src={items.video.url} controls style={{ width: '100%', height: '100%', display: 'block' }} />
                        </div>
                    </motion.div>
                )}
            </div>

            <CaptionModal
                isOpen={isCaptionModalOpen}
                onClose={() => setIsCaptionModalOpen(false)}
                value={localCopy}
                onChange={setLocalCopy}
                titleValue={localTitle}
                onTitleChange={setLocalTitle}
                onSave={() => handleSimulatedUpload('copy')}
                isSaving={isSaving}
            />
        </motion.div>
    );
};

export default ContentEditorProjectDetail;

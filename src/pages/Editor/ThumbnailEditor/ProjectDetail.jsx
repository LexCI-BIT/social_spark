import React, { useEffect, useState } from 'react';
import {
    ArrowLeft,
    Image as ImageIcon,
    Check,
    Clock,
    AlertCircle,
    CheckCircle2,
    Upload,
    FileVideo,
    Sparkles
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../../services/api';
import { ProjectStatus, ItemStatus } from '../../../models/Constants';

import SubmissionCard from '../components/SubmissionCard';


const ThumbnailEditorProjectDetail = ({ onBack }) => {
    const { id: projectId } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploadingType, setUploadingType] = useState(null);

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

    const handleSimulatedUpload = async (type, file = null) => {
        setUploadingType(type);

        let data = {};
        if (file) {
            const reader = new FileReader();
            const fileDataPromise = new Promise((resolve) => {
                reader.onload = (e) => resolve(e.target.result);
                reader.readAsDataURL(file);
            });

            const fileData = await fileDataPromise;
            data = {
                url: fileData,
                fileName: file.name,
                fileSize: `${(file.size / 1024 / 1024).toFixed(1)}MB`
            };
        }

        if (Object.keys(data).length > 0) {
            const res = await api.submitItem(projectId, type, data);
            if (res.success) fetchProject();
        }

        setUploadingType(null);
    };

    const handleFileChange = (e, type) => {
        const file = e.target.files[0];
        if (file) {
            handleSimulatedUpload(type, file);
        }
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
        thumbnail: { status: ItemStatus.AWAITING }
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
                            Thumbnail Assignment • Created {new Date(project.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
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
                        title="Thumbnail Design"
                        type="thumbnail"
                        item={items.thumbnail}
                        icon={ImageIcon}
                        color="#ec4899"
                        uploadingType={uploadingType}
                        handleFileChange={handleFileChange}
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
        </motion.div>
    );
};

export default ThumbnailEditorProjectDetail;

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Check, AlertCircle, Clock, Type } from 'lucide-react';
import { ItemStatus } from '../../../models/Constants';

const SubmissionCard = ({
    title,
    type,
    item,
    icon: Icon,
    color,
    uploadingType,
    handleFileChange,
    localCopy,
    onOpenCaptionModal,
    isEditable: manualIsEditable
}) => {
    const safeItem = item || { status: ItemStatus.AWAITING, version: 0 };
    const isEditable = manualIsEditable !== undefined ? manualIsEditable : (safeItem.status === ItemStatus.AWAITING || safeItem.status === ItemStatus.REVISION);
    const isUploading = uploadingType === type;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card"
            style={{
                padding: '28px',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
                position: 'relative',
                border: isUploading ? `2px solid ${color}` : '1px solid var(--glass-border)',
                background: isUploading ? `rgba(255,255,255,0.03)` : 'var(--glass-bg)',
                boxShadow: isUploading ? `0 0 32px ${color}20` : 'none',
                minWidth: '340px'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ padding: '12px', borderRadius: '14px', background: `${color}15`, border: `1px solid ${color}30` }}>
                        <Icon size={24} color={color} />
                    </div>
                    <div>
                        <h4 style={{ fontWeight: '800', fontSize: '17px', letterSpacing: '-0.3px' }}>{title}</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                            {safeItem.status === ItemStatus.APPROVED ? (
                                <span style={{ color: 'var(--accent)', fontSize: '11px', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>
                                    <Check size={12} /> APPROVED
                                </span>
                            ) : safeItem.status === ItemStatus.REVISION ? (
                                <span style={{ color: 'var(--error)', fontSize: '11px', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(239, 68, 68, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>
                                    <AlertCircle size={12} /> REVISION
                                </span>
                            ) : safeItem.status === ItemStatus.REVIEW ? (
                                <span style={{ color: '#f59e0b', fontSize: '11px', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(245, 158, 11, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>
                                    <Clock size={12} /> IN REVIEW
                                </span>
                            ) : (
                                <p style={{ fontSize: '12px', color: 'var(--text-dim)', fontWeight: '600' }}>Missing Submission</p>
                            )}
                        </div>
                    </div>
                </div>
                <div style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-dim)', background: 'var(--nav-hover)', padding: '4px 8px', borderRadius: '6px' }}>
                    V{safeItem.version || 0}
                </div>
            </div>

            {safeItem.feedback && safeItem.status === ItemStatus.REVISION && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '16px', borderLeft: '4px solid var(--error)', position: 'relative' }}
                >
                    <p style={{ fontSize: '11px', fontWeight: '900', color: 'var(--error)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Manager Feedback</p>
                    <p style={{ fontSize: '14px', lineHeight: '1.5', color: 'rgba(255,255,255,0.9)' }}>{safeItem.feedback}</p>
                </motion.div>
            )}

            <div
                style={{
                    flex: 1,
                    border: isUploading ? `2px solid ${color}` : '2px dashed var(--glass-border)',
                    borderRadius: '20px',
                    padding: safeItem.url || (type === 'copy' && localCopy) ? '0' : '24px',
                    textAlign: 'center',
                    background: isUploading ? `${color}05` : 'rgba(255,255,255,0.01)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '220px',
                    position: 'relative',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    overflow: 'hidden',
                    boxShadow: 'inset 0 0 24px rgba(0,0,0,0.2)'
                }}
            >
                {isUploading ? (
                    <div style={{ textAlign: 'center' }}>
                        <motion.div
                            animate={{ rotate: 360, scale: [1, 1.1, 1] }}
                            transition={{ rotate: { repeat: Infinity, duration: 1.5, ease: 'linear' }, scale: { repeat: Infinity, duration: 2 } }}
                            style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center' }}
                        >
                            <Upload size={40} color={color} />
                        </motion.div>
                        <p style={{ fontSize: '14px', fontWeight: '700', color: color }}>Uploading {title}...</p>
                        <p style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px' }}>Almost there</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', width: '100%', height: '100%' }}>
                        {type === 'copy' ? (
                            localCopy ? (
                                <div
                                    style={{ width: '100%', height: '100%', padding: '24px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '12px', cursor: isEditable ? 'pointer' : 'default', overflowY: 'auto', maxHeight: '200px' }}
                                    onClick={isEditable ? onOpenCaptionModal : undefined}
                                >
                                    {item?.title && (
                                        <div style={{ fontWeight: '800', color: 'white', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>
                                            {item.title}
                                        </div>
                                    )}
                                    <div style={{ fontSize: '14px', lineHeight: '1.6', color: 'rgba(255,255,255,0.8)' }}>
                                        {localCopy}
                                    </div>
                                </div>
                            ) : (
                                <div style={{ padding: '32px', cursor: 'pointer' }} onClick={onOpenCaptionModal}>
                                    <motion.div
                                        whileHover={{ y: -4, scale: 1.1 }}
                                        style={{ width: '64px', height: '64px', borderRadius: '20px', background: 'var(--nav-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 8px 16px rgba(0,0,0,0.2)' }}
                                    >
                                        <Type size={28} color="var(--text-dim)" />
                                    </motion.div>
                                    <p style={{ fontSize: '14px', fontWeight: '700', marginBottom: '4px' }}>Write Title & Caption</p>
                                    <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Share the story behind this video</p>
                                </div>
                            )
                        ) : safeItem.status === ItemStatus.AWAITING || (!safeItem.url && safeItem.status === ItemStatus.REVISION) ? (
                            <div style={{ padding: '32px' }}>
                                <motion.div
                                    whileHover={{ y: -4, scale: 1.1 }}
                                    style={{ width: '64px', height: '64px', borderRadius: '20px', background: 'var(--nav-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 8px 16px rgba(0,0,0,0.2)' }}
                                >
                                    <Upload size={28} color="var(--text-dim)" />
                                </motion.div>
                                <p style={{ fontSize: '14px', fontWeight: '700', marginBottom: '4px' }}>Upload {title}</p>
                                <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>{type === 'video' ? 'MP4 or MOV' : 'JPG or PNG'} up to 50MB</p>
                            </div>
                        ) : (
                            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={safeItem.url}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        style={{ width: '100%', height: '100%' }}
                                    >
                                        {type === 'video' ? (
                                            <video
                                                src={safeItem.url}
                                                controls
                                                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                            />
                                        ) : (
                                            <img
                                                src={safeItem.url}
                                                alt={title}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                            />
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
                {isEditable && !isUploading && (
                    type === 'copy' ? (
                        <button
                            onClick={onOpenCaptionModal}
                            className="btn btn-primary"
                            style={{ flex: 1, height: '48px', justifyContent: 'center', fontSize: '14px', fontWeight: '700', borderRadius: '14px', background: color, border: 'none', boxShadow: `0 4px 12px ${color}40` }}
                        >
                            <Type size={18} /> {localCopy ? 'Edit Content' : 'Write Content'}
                        </button>
                    ) : (
                        <label className="btn btn-primary" style={{ flex: 1, height: '48px', justifyContent: 'center', fontSize: '14px', fontWeight: '700', borderRadius: '14px', cursor: 'pointer', background: color, border: 'none', boxShadow: `0 4px 12px ${color}40` }}>
                            <Upload size={18} /> {safeItem.url ? `Replace ${title}` : `Upload ${title}`}
                            <input type="file" hidden onChange={(e) => handleFileChange(e, type)} accept={type === 'video' ? "video/*" : "image/*"} />
                        </label>
                    )
                )}
            </div>
        </motion.div>
    );
};

export default SubmissionCard;

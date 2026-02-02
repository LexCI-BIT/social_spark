import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Type, Save } from 'lucide-react';

const CaptionModal = ({ isOpen, onClose, value, onChange, titleValue, onTitleChange, onSave, isSaving }) => (
    <AnimatePresence>
        {isOpen && (
            <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    style={{ position: 'absolute', inset: 0, background: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(8px)' }}
                />
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="glass-card"
                    style={{
                        position: 'relative',
                        width: '100%',
                        maxWidth: '800px',
                        padding: '40px',
                        background: 'rgba(30, 41, 59, 0.7)',
                        border: '1px solid var(--glass-border)',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '24px'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h2 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px', color: 'white' }}>Write Content</h2>
                            <p style={{ color: 'var(--text-dim)', fontSize: '15px', marginTop: '4px' }}>Craft a compelling story and title for your video.</p>
                        </div>
                        <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)' }}>
                            <Type size={24} color="#10b981" />
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Video Title (Official)</label>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="Enter the title for the platform..."
                            value={titleValue}
                            onChange={(e) => onTitleChange(e.target.value)}
                            style={{ background: 'rgba(0,0,0,0.2)', color: 'white' }}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Description / Caption</label>
                        <textarea
                            autoFocus
                            style={{
                                width: '100%',
                                minHeight: '200px',
                                background: 'rgba(0, 0, 0, 0.2)',
                                border: '1px solid var(--glass-border)',
                                borderRadius: '16px',
                                padding: '24px',
                                color: 'white',
                                fontSize: '16px',
                                lineHeight: '1.7',
                                resize: 'none',
                                outline: 'none',
                                transition: 'border-color 0.2s'
                            }}
                            placeholder="Start typing your content here..."
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
                        <button
                            onClick={onClose}
                            className="btn btn-ghost"
                            style={{ padding: '12px 24px', borderRadius: '12px', fontWeight: '700' }}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onSave}
                            disabled={isSaving || !value}
                            className="btn btn-primary"
                            style={{
                                padding: '12px 32px',
                                borderRadius: '12px',
                                fontWeight: '700',
                                background: 'var(--accent)',
                                minWidth: '160px',
                                boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3)'
                            }}
                        >
                            {isSaving ? (
                                <motion.div animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>Submitting...</motion.div>
                            ) : (
                                <><Save size={18} /> Save & Submit</>
                            )}
                        </button>
                    </div>
                </motion.div>
            </div>
        )}
    </AnimatePresence>
);

export default CaptionModal;

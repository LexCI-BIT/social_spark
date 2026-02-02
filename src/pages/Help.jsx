import React from 'react';
import { ArrowLeft, ExternalLink, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Help = () => {
    const navigate = useNavigate();

    return (
        <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
            <button
                onClick={() => navigate(-1)}
                className="btn btn-ghost"
                style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: 0 }}
            >
                <ArrowLeft size={20} /> Back
            </button>

            <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px' }}>Help & Instructions</h1>
            <p style={{ color: 'var(--text-dim)', marginBottom: '40px' }}>Guide to setting up YouTube integration.</p>

            <div className="glass-card" style={{ padding: '32px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Info size={24} color="var(--primary)" />
                    Getting a Google Client ID
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div className="step">
                        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-bright)' }}>1. Go to Google Cloud Console</h3>
                        <p style={{ color: 'var(--text-dim)', lineHeight: '1.6' }}>
                            Visit the <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>Google Cloud Console</a>.
                        </p>
                    </div>

                    <div className="step">
                        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-bright)' }}>2. Create a Project</h3>
                        <p style={{ color: 'var(--text-dim)', lineHeight: '1.6' }}>
                            Create a new project or select an existing one.
                        </p>
                    </div>

                    <div className="step">
                        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-bright)' }}>3. Enable YouTube Data API</h3>
                        <p style={{ color: 'var(--text-dim)', lineHeight: '1.6' }}>
                            Go to <strong>APIs & Services {'>'} Library</strong>. Search for "YouTube Data API v3" and enable it.
                        </p>
                    </div>

                    <div className="step">
                        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-bright)' }}>4. Configure OAuth Consent Screen</h3>
                        <p style={{ color: 'var(--text-dim)', lineHeight: '1.6' }}>
                            Go to <strong>APIs & Services {'>'} OAuth consent screen</strong>.
                            <ul style={{ listStyleType: 'disc', paddingLeft: '24px', marginTop: '8px' }}>
                                <li>Choose <strong>External</strong> User Type.</li>
                                <li>Fill in the required app information.</li>
                                <li>Add <strong>./auth/youtube.upload</strong> and <strong>./auth/youtube</strong> scopes.</li>
                                <li>Add your email as a Test User.</li>
                            </ul>
                        </p>
                    </div>

                    <div className="step">
                        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-bright)' }}>5. Create Credentials</h3>
                        <p style={{ color: 'var(--text-dim)', lineHeight: '1.6' }}>
                            Go to <strong>APIs & Services {'>'} Credentials</strong>.
                            <br />
                            Click <strong>Create Credentials {'>'} OAuth Client ID</strong>.
                            <ul style={{ listStyleType: 'disc', paddingLeft: '24px', marginTop: '8px' }}>
                                <li>Application type: <strong>Web application</strong></li>
                                <li>Authorized JavaScript origins: <code>http://localhost:5173</code> (or your domain)</li>
                                <li>Authorized redirect URIs: <code>http://localhost:5173</code></li>
                            </ul>
                        </p>
                    </div>

                    <div className="step">
                        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-bright)' }}>6. Copy Client ID</h3>
                        <p style={{ color: 'var(--text-dim)', lineHeight: '1.6' }}>
                            Copy the generated <strong>Client ID</strong> and paste it into the Settings page in this app.
                        </p>
                    </div>
                </div>
            </div>

            <div className="glass-card" style={{ padding: '32px', marginTop: '32px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <ExternalLink size={24} color="var(--error)" />
                    Enable YouTube Features
                </h2>

                <p style={{ color: 'var(--text-dim)', marginBottom: '16px' }}>
                    To upload thumbnails and longer videos, you need to verify your channel features.
                </p>

                <div style={{ background: 'var(--input-bg)', padding: '16px', borderRadius: '8px', borderLeft: '4px solid var(--error)' }}>
                    <p style={{ fontWeight: '600', marginBottom: '8px' }}>Instructions:</p>
                    <ol style={{ paddingLeft: '20px', color: 'var(--text-dim)', lineHeight: '1.6' }}>
                        <li>Open <a href="https://studio.youtube.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>YouTube Studio</a>.</li>
                        <li>Go to <strong>Settings</strong> {'>'} <strong>Channel</strong> {'>'} <strong>Feature eligibility</strong>.</li>
                        <li>Enable <strong>Intermediate features</strong> (requires phone verification) for custom thumbnails and videos over 15 minutes.</li>
                        <li>Enable <strong>Advanced features</strong> for higher daily upload limits.</li>
                    </ol>
                </div>
            </div>
        </div>
    );
};

export default Help;

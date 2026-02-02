import React, { useState, useEffect } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { Link } from 'react-router-dom';
import { Youtube, ExternalLink, CheckCircle2, AlertCircle, LogOut, HelpCircle } from 'lucide-react';
import { api } from '../services/api';

const Settings = () => {
    const [isConnected, setIsConnected] = useState(false);
    const [expiresAt, setExpiresAt] = useState(null);
    const [clientId, setClientId] = useState('');

    useEffect(() => {
        const stored = localStorage.getItem('google_client_id');
        if (stored) setClientId(stored);
        checkConnection();
    }, []);

    const saveClientId = () => {
        if (clientId.trim()) {
            localStorage.setItem('google_client_id', clientId.trim());
            window.location.reload();
        }
    };

    const checkConnection = async () => {
        const db = api.getDb();
        if (db.auth?.youtube?.accessToken) {
            const token = db.auth.youtube.accessToken;

            // Validate token with Google to Ensure it's active
            try {
                const res = await fetch(`https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${token}`);
                if (res.ok) {
                    const info = await res.json();
                    // Update expiry based on actual remaining validity
                    const newExpiresAt = Math.floor(Date.now() / 1000) + parseInt(info.expires_in);

                    // Update in DB without overwriting the whole object if possible, 
                    // but simply re-saving works here since we just read it.
                    api.saveAuthToken({
                        accessToken: token,
                        expiresAt: newExpiresAt
                    });

                    setIsConnected(true);
                    setExpiresAt(newExpiresAt);
                } else {
                    // Token is invalid/revoked
                    console.warn("Stored token is invalid, disconnecting.");
                    api.clearAuthToken();
                    setIsConnected(false);
                    setExpiresAt(null);
                }
            } catch (e) {
                console.error("Failed to validate token", e);
                // If offline or API error, fall back to stored expiry check
                // but keep UI as is to prevent flashing disconnected on temporary network error
                setIsConnected(true);
                setExpiresAt(db.auth.youtube.expiresAt);
            }
        } else {
            setIsConnected(false);
            setExpiresAt(null);
        }
    };

    const login = useGoogleLogin({
        onSuccess: (tokenResponse) => {
            console.log("OAuth Success:", tokenResponse);
            // Calculate expiry (default 1 hour = 3600s)
            const expiresAt = Math.floor(Date.now() / 1000) + tokenResponse.expires_in;

            api.saveAuthToken({
                accessToken: tokenResponse.access_token,
                expiresAt: expiresAt
            });

            checkConnection();
        },
        onError: error => console.error('Login Failed:', error),
        scope: 'https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.force-ssl https://www.googleapis.com/auth/youtube.upload',
    });

    const handleDisconnect = () => {
        if (window.confirm('Are you sure you want to disconnect YouTube?')) {
            api.clearAuthToken();
            checkConnection();
        }
    };

    const isExpired = expiresAt && Date.now() / 1000 > expiresAt;

    return (
        <div style={{ padding: '40px', maxWidth: '800px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '40px' }}>
                <div>
                    <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px' }}>Settings</h1>
                    <p style={{ color: 'var(--text-dim)' }}>Manage your integrations and account settings.</p>
                </div>
                <Link to="/help" className="btn btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <HelpCircle size={20} /> Help & Instructions
                </Link>
            </div>

            <div className="glass-card" style={{ padding: '32px', marginBottom: '32px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px' }}>Google Client Configuration</h2>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end' }}>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)' }}>Client ID</label>
                        <input
                            type="text"
                            value={clientId}
                            onChange={(e) => setClientId(e.target.value)}
                            placeholder="Enter your Google Client ID"
                            style={{
                                width: '100%',
                                padding: '12px',
                                borderRadius: '8px',
                                border: '1px solid var(--glass-border)',
                                background: 'var(--input-bg)',
                                color: 'var(--text-bright)'
                            }}
                        />
                    </div>
                    <button onClick={saveClientId} className="btn btn-primary">Save & Reload</button>
                </div>
                <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-dim)' }}>
                    Required for YouTube integration. <Link to="/help" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>How to get a Client ID?</Link>
                </p>
            </div>

            <div className="glass-card" style={{ padding: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                    <div style={{ padding: '12px', background: '#FF000015', borderRadius: '12px' }}>
                        <Youtube size={32} color="#FF0000" />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '20px', fontWeight: '700' }}>YouTube Integration</h2>
                        <p style={{ color: 'var(--text-dim)', fontSize: '14px' }}>Connect your channel to publish videos directly.</p>
                    </div>
                </div>

                <div style={{
                    padding: '24px',
                    borderRadius: '16px',
                    background: isConnected ? 'rgba(16, 185, 129, 0.05)' : 'var(--nav-hover)',
                    border: isConnected ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid var(--glass-border)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {isConnected ? (
                                isExpired ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--warning)' }}>
                                        <AlertCircle size={20} />
                                        <span style={{ fontWeight: '700' }}>Connection Expired</span>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent)' }}>
                                        <CheckCircle2 size={20} />
                                        <span style={{ fontWeight: '700' }}>Connected to YouTube</span>
                                    </div>
                                )
                            ) : (
                                <span style={{ color: 'var(--text-dim)', fontWeight: '600' }}>Not Connected</span>
                            )}
                        </div>

                        {isConnected ? (
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <a
                                    href="https://studio.youtube.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-ghost"
                                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                                >
                                    <ExternalLink size={16} /> Open Studio
                                </a>
                                {isExpired ? (
                                    <button onClick={() => login()} className="btn btn-primary">Reconnect</button>
                                ) : (
                                    <button onClick={handleDisconnect} className="btn btn-ghost" style={{ color: 'var(--error)' }}>
                                        <LogOut size={16} /> Disconnect
                                    </button>
                                )}
                            </div>
                        ) : (
                            <button
                                onClick={() => login()}
                                className="btn btn-primary"
                                style={{ background: '#FF0000', border: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}
                            >
                                <Youtube size={18} /> Connect YouTube Account
                            </button>
                        )}
                    </div>

                    {isConnected && !isExpired && (
                        <p style={{ marginTop: '16px', fontSize: '13px', color: 'var(--text-dim)' }}>
                            Token expires in {Math.round((expiresAt - Date.now() / 1000) / 60)} minutes.
                            <br />
                            <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline', marginTop: '4px', display: 'inline-block' }}>
                                Open YouTube
                            </a>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;

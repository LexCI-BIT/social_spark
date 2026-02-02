import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogIn, Sparkles } from 'lucide-react';

const Login = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const res = await login(email);
        if (res.success) {
            navigate('/dashboard');
        } else {
            setError(res.message);
        }
        setLoading(false);
    };

    return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '40px' }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{ display: 'inline-flex', padding: '12px', background: 'var(--primary)', borderRadius: '12px', marginBottom: '16px' }}>
                        <Sparkles color="white" size={32} />
                    </div>
                    <h1 style={{ fontSize: '24px', marginBottom: '8px' }}>Social Spark</h1>
                    <p style={{ color: 'var(--text-dim)' }}>Manage your content workflow</p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-dim)' }}>Email Address</label>
                        <input
                            type="email"
                            className="input-field"
                            placeholder="e.g. manager@spark.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {error && <p style={{ color: 'var(--error)', fontSize: '14px' }}>{error}</p>}

                    <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }} disabled={loading}>
                        {loading ? 'Signing in...' : (
                            <>
                                <LogIn size={20} />
                                Sign In
                            </>
                        )}
                    </button>
                </form>

                <div style={{ marginTop: '32px', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', fontSize: '14px' }}>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '8px' }}>Demo Accounts:</p>
                    <p style={{ cursor: 'pointer', color: 'var(--primary)', marginBottom: '4px' }} onClick={() => setEmail('manager@spark.com')}>manager@spark.com (Manager)</p>
                    <p style={{ cursor: 'pointer', color: 'var(--primary)', marginBottom: '4px' }} onClick={() => setEmail('video@spark.com')}>video@spark.com (Video Editor)</p>
                    <p style={{ cursor: 'pointer', color: 'var(--primary)', marginBottom: '4px' }} onClick={() => setEmail('thumbnail@spark.com')}>thumbnail@spark.com (Thumbnail Editor)</p>
                    <p style={{ cursor: 'pointer', color: 'var(--primary)' }} onClick={() => setEmail('content@spark.com')}>content@spark.com (Content Editor)</p>
                </div>
            </div>
        </div>
    );
};

export default Login;

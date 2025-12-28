import React, { useState, useEffect } from 'react';
import { Lock, Key, ArrowRight, ShieldCheck } from 'lucide-react';
import reactLogo from '../assets/react.svg';

const PasscodeGate = ({ children }) => {
    const [inputCode, setInputCode] = useState('');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [error, setError] = useState(false);

    // Retrieve the secret code from environment variables
    const SECRET_CODE = import.meta.env.VITE_APP_ACCESS_CODE;

    useEffect(() => {
        // Check session storage on mount to persist login during session
        const storedAuth = sessionStorage.getItem('cynx_auth_token');
        if (storedAuth === SECRET_CODE) {
            setIsAuthenticated(true);
        }
    }, [SECRET_CODE]);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (inputCode === SECRET_CODE) {
            setIsAuthenticated(true);
            sessionStorage.setItem('cynx_auth_token', SECRET_CODE);
            setError(false);
        } else {
            setError(true);
            // Shake effect or clear input could go here
            setTimeout(() => setError(false), 2000);
        }
    };

    if (isAuthenticated) {
        return <>{children}</>;
    }

    // Reuse the beautiful light theme from the sign-in page
    return (
        <div style={{
            height: '100vh',
            width: '100vw',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
            fontFamily: 'Inter, sans-serif'
        }}>
            {/* Decorative Background Elements similar to login */}
            <div style={{
                position: 'absolute',
                top: '-50%',
                left: '-50%',
                width: '200%',
                height: '200%',
                background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%)',
                transform: 'rotate(30deg)',
                pointerEvents: 'none'
            }}></div>

            <div style={{
                background: 'white',
                padding: '50px',
                borderRadius: '24px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
                maxWidth: '400px',
                width: '90%',
                zIndex: 10,
                textAlign: 'center',
                border: '1px solid #fff'
            }}>
                <div style={{ marginBottom: '30px' }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        background: 'linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)',
                        borderRadius: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 20px',
                        boxShadow: '0 10px 20px rgba(76, 161, 175, 0.3)'
                    }}>
                        <Key color="white" size={40} />
                    </div>
                    <h1 style={{
                        margin: '0',
                        fontSize: '1.8rem',
                        fontWeight: '700',
                        color: '#2c3e50'
                    }}>
                        Enter Access Code
                    </h1>
                    <p style={{
                        margin: '10px 0 0',
                        color: '#7f8c8d',
                        lineHeight: '1.5'
                    }}>
                        This is a private application. Please enter your secret key to continue.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ position: 'relative', marginBottom: '20px' }}>
                        <div style={{
                            position: 'absolute',
                            left: '15px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#bdc3c7'
                        }}>
                            <Lock size={18} />
                        </div>
                        <input
                            type="password"
                            value={inputCode}
                            onChange={(e) => setInputCode(e.target.value)}
                            placeholder="Secret Key"
                            style={{
                                width: '100%',
                                padding: '15px 15px 15px 45px',
                                border: `2px solid ${error ? '#e74c3c' : '#ecf0f1'}`,
                                borderRadius: '12px',
                                fontSize: '1rem',
                                outline: 'none',
                                transition: 'border-color 0.3s',
                                boxSizing: 'border-box',
                                background: '#f9f9f9',
                                color: '#2c3e50'
                            }}
                            autoFocus
                        />
                    </div>

                    {error && (
                        <div style={{
                            color: '#e74c3c',
                            fontSize: '0.9rem',
                            marginBottom: '15px',
                            fontWeight: '500'
                        }}>
                            Invalid Access Code
                        </div>
                    )}

                    <button
                        type="submit"
                        style={{
                            width: '100%',
                            padding: '15px',
                            background: 'linear-gradient(90deg, #2c3e50, #4ca1af)',
                            border: 'none',
                            borderRadius: '12px',
                            color: 'white',
                            fontSize: '1rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            transition: 'transform 0.1s',
                            boxShadow: '0 5px 15px rgba(44, 62, 80, 0.2)'
                        }}
                        onMouseDown={e => e.currentTarget.style.transform = 'scale(0.98)'}
                        onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        <span>Unlock Access</span>
                        <ArrowRight size={18} />
                    </button>
                </form>

                <div style={{ marginTop: '30px', fontSize: '0.8rem', color: '#bdc3c7' }}>
                    Secured by Cynx AI
                </div>
            </div>
        </div>
    );
};

export default PasscodeGate;

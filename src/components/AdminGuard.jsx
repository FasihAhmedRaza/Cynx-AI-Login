import React from 'react';
import { useUser, SignOutButton } from "@clerk/clerk-react";
import { ShieldAlert, LogOut } from 'lucide-react';

const AdminGuard = ({ children }) => {
    const { user, isLoaded, isSignedIn } = useUser();

    if (!isLoaded) {
        return (
            <div style={{
                height: '100vh',
                width: '100vw',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                background: '#f5f7fa',
                color: '#333'
            }}>
                Loading...
            </div>
        );
    }

    if (!isSignedIn) {
        return null; // Should be handled by Clerk's SignedOut, but safe fallback
    }

    const role = user.publicMetadata.role;

    if (role !== 'admin') {
        return (
            <div style={{
                height: '100vh',
                width: '100vw',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                background: '#f5f7fa',
                color: '#333',
                fontFamily: 'Inter, sans-serif'
            }}>
                <div style={{
                    background: 'white',
                    padding: '40px',
                    borderRadius: '16px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                    maxWidth: '400px',
                    textAlign: 'center',
                    border: '1px solid #e1e4e8'
                }}>
                    <div style={{
                        margin: '0 auto 20px',
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        background: '#fff2f2',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#dc3545'
                    }}>
                        <ShieldAlert size={32} />
                    </div>

                    <h2 style={{ margin: '0 0 10px 0', fontSize: '1.5rem', fontWeight: '700' }}>Access Denied</h2>
                    <p style={{ margin: '0 0 30px 0', color: '#666', lineHeight: '1.5' }}>
                        This application is restricted to authorized administrators only. Your account does not have the required permissions.
                    </p>

                    <div style={{ padding: '15px', background: '#f8f9fa', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', color: '#555' }}>
                        Logged in as: <strong>{user.primaryEmailAddress.emailAddress}</strong>
                    </div>

                    <SignOutButton>
                        <button style={{
                            background: '#333',
                            color: 'white',
                            border: 'none',
                            padding: '12px 24px',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            fontWeight: '500',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            width: '100%',
                            transition: 'background 0.2s'
                        }}>
                            <LogOut size={16} />
                            Sign Out
                        </button>
                    </SignOutButton>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};

export default AdminGuard;

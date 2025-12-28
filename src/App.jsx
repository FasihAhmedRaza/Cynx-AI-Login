import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SignedIn, SignedOut, SignIn, UserButton } from "@clerk/clerk-react";
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import PasscodeGate from './components/PasscodeGate';
import './index.css';
import reactLogo from './assets/react.svg';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSelectTemplate = (template) => {
    // Create a new object with a timestamp to ensure state change triggers effects
    // even if the same template is selected again.
    setSelectedTemplate({ ...template, _ts: Date.now() });
    console.log("Selected template:", template);
  };

  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <SignedOut>
        <div style={{ display: 'flex', height: '100vh', width: '100vw', fontFamily: 'Inter, sans-serif' }}>
          {/* Left Side - Branding */}
          <div style={{
            flex: '1.2',
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', // Light Blue/Grey Gradient
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            color: '#333', // Dark text
            padding: '40px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Decorative Background Elements */}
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

            <div style={{ zIndex: 2, textAlign: 'center' }}>
              <img
                src={reactLogo}
                alt="Cynx AI Logo"
                style={{
                  width: '120px',
                  height: '120px',
                  marginBottom: '20px',
                  filter: 'drop-shadow(0 10px 15px rgba(0, 0, 0, 0.1))'
                }}
              />
              <h1 style={{
                fontSize: '3.5rem',
                fontWeight: '800',
                marginBottom: '10px',
                background: 'linear-gradient(90deg, #2c3e50, #4ca1af)', // Darker gradient text
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                Cynx AI
              </h1>
              <p style={{
                fontSize: '1.2rem',
                color: '#555',
                letterSpacing: '2px',
                fontWeight: '500'
              }}>
                IMAGINE. GENERATE.
              </p>
            </div>

            <div style={{
              position: 'absolute',
              bottom: '40px',
              fontSize: '0.8rem',
              color: '#777'
            }}>
              Powered by Advanced AI
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div style={{
            flex: '0.8',
            background: '#ffffff', // Pure white
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            boxShadow: '-5px 0 20px rgba(0,0,0,0.05)',
            zIndex: 3
          }}>
            <SignIn
              appearance={{
                elements: {
                  rootBox: {
                    boxShadow: 'none',
                    width: '100%'
                  },
                  card: {
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
                    border: '1px solid #eaeaea',
                  },
                  // Light theme defaults work well for the rest
                  footerActionLink: { color: '#4ca1af' },
                  formButtonPrimary: { background: '#4ca1af' }
                }
              }}
            />
          </div>
        </div>
      </SignedOut>

      <SignedIn>
        <Router>
          <PasscodeGate>
            <div style={{ display: 'flex', width: '100vw', height: '100dvh', overflow: 'hidden' }}>
              <Sidebar
                isOpen={sidebarOpen}
                toggleSidebar={toggleSidebar}
                onSelectTemplate={handleSelectTemplate}
                selectedTemplate={selectedTemplate}
              />
              <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 100 }}>
                  {/* UserButton placed here usually, or inside ChatInterface header */}
                </div>
                <Routes>
                  <Route path="/" element={<Home selectedTemplate={selectedTemplate} sidebarOpen={sidebarOpen} toggleSidebar={toggleSidebar} />} />
                  {/* Add other routes here */}
                </Routes>
              </div>
            </div>
          </PasscodeGate>
        </Router>
      </SignedIn>
    </div>
  );
}

export default App;

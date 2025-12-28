import React from 'react';
import ChatInterface from '../components/ChatInterface';

const Home = ({ selectedTemplate, sidebarOpen, toggleSidebar }) => {
    return (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <ChatInterface selectedTemplate={selectedTemplate} sidebarOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
        </div>
    );
};

export default Home;

import React, { useState, useEffect } from 'react';
import { X, Calendar, Image as ImageIcon, Heart } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import './HistoryModal.css';
import { API_BASE_URL } from '../config';

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

const HistoryModal = ({ isOpen, onClose, onSelectImage }) => {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchHistory();
        }
    }, [isOpen]);

    const fetchHistory = async () => {
        if (!supabase) {
            console.error("Supabase client not initialized. Check .env variables.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('generated_images')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setImages(data || []);
        } catch (error) {
            console.error("Error fetching history:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation(); // Prevent selecting the image
        if (!confirm("Are you sure you want to delete this image from history?")) return;

        try {
            // Optimistic update
            setImages(prev => prev.filter(img => img.id !== id));

            const response = await fetch(`${API_BASE_URL}/api/delete_history_item`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ id }),
            });

            if (!response.ok) {
                throw new Error('Failed to delete');
            }
        } catch (error) {
            console.error("Error deleting image:", error);
            alert("Failed to delete image. Please try again.");
            fetchHistory(); // Revert on error
        }
    };

    const handleToggleFavourite = async (e, img) => {
        e.stopPropagation();
        const newStatus = !img.is_favourite;

        try {
            // Optimistic update
            setImages(prev => prev.map(item =>
                item.id === img.id ? { ...item, is_favourite: newStatus } : item
            ));

            const response = await fetch(`${API_BASE_URL}/api/toggle_favourite`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: img.id, is_favourite: newStatus }),
            });

            if (!response.ok) throw new Error('Failed to update');
        } catch (error) {
            console.error("Error updating favourite:", error);
            fetchHistory(); // Revert
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content history-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="header-top">
                        <h2>History</h2>
                        <button className="close-btn" onClick={onClose}>
                            <X size={24} />
                        </button>
                    </div>
                    <div className="search-container">
                        <input
                            type="text"
                            placeholder="Search by prompt or template..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="history-search-input"
                        />
                    </div>
                </div>

                <div className="modal-body">
                    {loading ? (
                        <div className="history-grid">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="history-item skeleton">
                                    <div className="history-image-skeleton"></div>
                                    <div className="history-info">
                                        <div className="history-text-skeleton" style={{ width: '60px' }}></div>
                                        <div className="history-text-skeleton" style={{ width: '40px' }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : images.length === 0 ? (
                        <div className="empty-state">
                            <ImageIcon size={48} />
                            <p>No generated images yet</p>
                        </div>
                    ) : (
                        <div className="history-grid">
                            {images.filter(img => {
                                const promptStr = typeof img.prompt === 'object' ? JSON.stringify(img.prompt) : (img.prompt || "");
                                const searchLower = searchTerm.toLowerCase();
                                return (
                                    promptStr.toLowerCase().includes(searchLower) ||
                                    (img.template_type && img.template_type.toLowerCase().includes(searchLower)) ||
                                    (img.template_name && img.template_name.toLowerCase().includes(searchLower))
                                );
                            }).map((img) => (
                                <div key={img.id} className="history-item" onClick={() => onSelectImage(img.image_url)}>
                                    <div className="history-image-wrapper" style={{ position: 'relative' }}>
                                        <HistoryImage src={img.image_url} alt={img.prompt || "Generated Image"} />
                                        <div className="item-actions" style={{ position: 'absolute', top: '5px', right: '5px', display: 'flex', gap: '5px' }}>
                                            <button
                                                className="action-icon-btn"
                                                onClick={(e) => handleToggleFavourite(e, img)}
                                                style={{
                                                    background: 'rgba(0,0,0,0.6)',
                                                    border: 'none',
                                                    borderRadius: '50%',
                                                    width: '24px',
                                                    height: '24px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    cursor: 'pointer',
                                                    color: img.is_favourite ? '#ff4b4b' : '#fff',
                                                    padding: 0
                                                }}
                                                title={img.is_favourite ? "Remove from Favourites" : "Add to Favourites"}
                                            >
                                                <Heart size={14} fill={img.is_favourite ? "#ff4b4b" : "none"} />
                                            </button>
                                            <button
                                                className="action-icon-btn"
                                                onClick={(e) => handleDelete(e, img.id)}
                                                style={{
                                                    background: 'rgba(0,0,0,0.6)',
                                                    border: 'none',
                                                    borderRadius: '50%',
                                                    width: '24px',
                                                    height: '24px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    cursor: 'pointer',
                                                    color: '#fff',
                                                    padding: 0
                                                }}
                                                title="Delete"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="history-info">
                                        <span className="history-date">
                                            <Calendar size={12} />
                                            {new Date(img.created_at).toLocaleDateString()}
                                        </span>
                                        {(() => {
                                            const promptData = img.prompt;
                                            let userInput = "";

                                            if (promptData) {
                                                if (typeof promptData === 'object') {
                                                    userInput = promptData.user_input;
                                                } else {
                                                    try {
                                                        const parsed = JSON.parse(promptData);
                                                        userInput = parsed.user_input;
                                                    } catch (e) {
                                                        // Fallback to regex for malformed JSON
                                                        const match = promptData.match(/"user_input":\s*"?([^"}\n,]+)"?/i);
                                                        if (match && match[1]) {
                                                            userInput = match[1].trim();
                                                        } else {
                                                            userInput = promptData;
                                                        }
                                                    }
                                                }
                                            }

                                            const displayPrompt = (userInput && userInput.trim()) || img.template_type || "Generated Image";
                                            return (
                                                <div className="history-type-container">
                                                    <span className="history-type" title={displayPrompt}>{displayPrompt}</span>
                                                    {img.template_name && (
                                                        <span className="template-badge" title={`Template: ${img.template_name}`}>
                                                            {img.template_name}
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        })()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const HistoryImage = ({ src, alt }) => {
    const [loaded, setLoaded] = useState(false);
    // Ensure absolute URL
    const fullUrl = src && src.startsWith('/static') ? `${API_BASE_URL}${src}` : src;

    return (
        <div className="history-image-container">
            {!loaded && <div className="history-image-skeleton"></div>}
            <img
                src={fullUrl}
                alt={alt}
                className={!loaded ? 'hidden' : ''}
                onLoad={() => setLoaded(true)}
                onError={(e) => {
                    e.target.src = 'https://placehold.co/150x150?text=Error';
                    setLoaded(true);
                }}
            />
        </div>
    );
};

export default HistoryModal;

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, Mic, Image as ImageIcon, X, ThumbsUp, ThumbsDown, Lightbulb, Wand2, Sun, Menu, Settings, ChevronDown, PanelLeft, History, Heart, Check, Sparkles, Video, Edit2, ShieldCheck } from 'lucide-react';
import { SignedIn, UserButton, useUser } from "@clerk/clerk-react";
import FeedbackModal from './FeedbackModal';
import ImagePreviewModal from './ImagePreviewModal';
import HistoryModal from './HistoryModal';
import FavouritesModal from './FavouritesModal';
import AspectRatioSelector from './AspectRatioSelector';
import ResolutionSelector from './ResolutionSelector';
import { API_BASE_URL } from '../config';
import userImage from '../assets/static/user.png';
import reactLogo from '../assets/react.svg';

const ChatInterface = ({ selectedTemplate, sidebarOpen, toggleSidebar }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [files, setFiles] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isTemplateLoading, setIsTemplateLoading] = useState(false);
    const [aspectRatio, setAspectRatio] = useState('9:16');
    const [resolution, setResolution] = useState('2K');
    const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
    const [previewModalOpen, setPreviewModalOpen] = useState(false);
    const [historyModalOpen, setHistoryModalOpen] = useState(false);
    const [favouritesModalOpen, setFavouritesModalOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [currentIceCube, setCurrentIceCube] = useState(null);
    const [imagePrompts, setImagePrompts] = useState({});

    const messagesEndRef = useRef(null);
    const messagesContainerRef = useRef(null);
    const fileInputRef = useRef(null);
    const filesRef = useRef([]);

    useEffect(() => {
        filesRef.current = files;
    }, [files]);

    useEffect(() => {
        const handleTemplateSelection = async () => {
            if (!selectedTemplate) return;

            setIsTemplateLoading(true);
            console.log("handleTemplateSelection triggered with:", selectedTemplate);

            const isIceCube = selectedTemplate.name.toLowerCase().includes('ice cube') ||
                ['snofilled', 'colored', 'paper', 'snofilled+paper'].includes(selectedTemplate.type.toLowerCase());

            console.log("isIceCube detected:", isIceCube);

            // 1. Immediate UI Feedback
            if (isIceCube) {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: `Selected ${selectedTemplate.name} ice cube. Please upload a logo image to render inside the ice cube`
                }]);

                setCurrentIceCube(selectedTemplate.type);
                setFiles([]); // Reset files for new selection
                setImagePrompts({});
            } else {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: `Added ${selectedTemplate.name} template`
                }]);

                setCurrentIceCube(null);
            }

            // 2. Notify backend (Async)
            try {
                await axios.post(`${API_BASE_URL}/api/template_selected`, {
                    template: selectedTemplate.type,
                    templateName: selectedTemplate.name,
                    isIceCube: isIceCube
                });
            } catch (err) {
                console.error("Error sending template selection:", err);
            }

            // 3. Load template image (For ALL templates, including ice cubes)
            const imageUrl = selectedTemplate.type === "double ludge"
                ? "/static/ludges/real ludge.png"
                : selectedTemplate.image;

            try {
                // Check if it's a relative path that needs backend prefix
                const fetchUrl = imageUrl.startsWith('/static') ? `${API_BASE_URL}${imageUrl}` : imageUrl;
                const response = await fetch(fetchUrl);
                const blob = await response.blob();
                const file = new File([blob], `${selectedTemplate.type}_template.png`, {
                    type: blob.type,
                    lastModified: Date.now()
                });

                // Set files based on type
                if (isIceCube) {
                    // Ice Cubes: Reset to just this template (user will add 1 logo later)
                    setFiles([file]);
                    setImagePrompts({ 0: "" }); // Initialize prompt for template
                } else {
                    // Others: Append to existing files (max 3)
                    setFiles(prev => {
                        if (prev.length >= 3) {
                            alert("You can only select up to 3 images.");
                            return prev;
                        }
                        const newFiles = [...prev, file];
                        // Initialize prompt for the new file
                        setImagePrompts(prevPrompts => ({
                            ...prevPrompts,
                            [newFiles.length - 1]: ""
                        }));
                        return newFiles;
                    });
                }
            } catch (err) {
                console.error("Error loading template image:", err);
            } finally {
                // Small delay for smooth transition
                setTimeout(() => setIsTemplateLoading(false), 800);
            }
        };

        handleTemplateSelection();
    }, [selectedTemplate]);

    const scrollToBottom = () => {
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleFileChange = (e) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files);
            if (currentIceCube) {
                // In ice cube mode, we need 2 files: 1 template (already there) + 1 logo (uploaded)
                if (files.length > 0) {
                    setFiles([files[0], selectedFiles[0]]);
                    setImagePrompts(prev => ({ ...prev, 1: "" }));
                } else {
                    setFiles(selectedFiles.slice(0, 2));
                    setImagePrompts({ 0: "", 1: "" });
                }
            } else {
                // Normal mode: max 3 total
                const totalFiles = files.length + selectedFiles.length;
                if (totalFiles > 3) {
                    alert("You can only select up to 3 images.");
                    const remainingSlots = 3 - files.length;
                    if (remainingSlots > 0) {
                        const newFilesToAdd = selectedFiles.slice(0, remainingSlots);
                        setFiles(prev => {
                            const updatedFiles = [...prev, ...newFilesToAdd];
                            const newPrompts = { ...imagePrompts };
                            newFilesToAdd.forEach((_, idx) => {
                                newPrompts[prev.length + idx] = "";
                            });
                            setImagePrompts(newPrompts);
                            return updatedFiles;
                        });
                    }
                } else {
                    setFiles(prev => {
                        const updatedFiles = [...prev, ...selectedFiles];
                        const newPrompts = { ...imagePrompts };
                        selectedFiles.forEach((_, idx) => {
                            newPrompts[prev.length + idx] = "";
                        });
                        setImagePrompts(newPrompts);
                        return updatedFiles;
                    });
                }
            }
        }
    };

    const removeFile = (index) => {
        setFiles(files.filter((_, i) => i !== index));
        const newPrompts = {};
        let newIndex = 0;
        Object.keys(imagePrompts).sort().forEach(key => {
            const keyInt = parseInt(key);
            if (keyInt !== index) {
                newPrompts[newIndex] = imagePrompts[keyInt];
                newIndex++;
            }
        });
        setImagePrompts(newPrompts);
    };

    const handleImagePromptChange = (index, text) => {
        setImagePrompts(prev => ({
            ...prev,
            [index]: text
        }));
    };

    const handleSubmit = async (e) => {
        e?.preventDefault();
        if (!input.trim() && files.length === 0) return;

        const userMessage = {
            role: 'user',
            content: input,
            images: files.map(f => URL.createObjectURL(f))
        };

        setMessages(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput('');
        setFiles([]);
        setImagePrompts({});
        setCurrentIceCube(null);
        setIsLoading(true);

        const formData = new FormData();
        formData.append('user_input', currentInput);
        formData.append('aspect_ratio', aspectRatio);
        formData.append('resolution', resolution);
        formData.append('image_prompts', JSON.stringify(imagePrompts));
        if (selectedTemplate?.name) {
            formData.append('template_name', selectedTemplate.name);
        }

        files.forEach(file => {
            formData.append('images', file);
        });

        try {
            const response = await axios.post(`${API_BASE_URL}/api/chatbot`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const botMessage = {
                role: 'assistant',
                content: response.data.response || "Here is your generated image:",
                image: response.data.image_url
            };

            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error("Error sending message:", error);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "Sorry, something went wrong. Please try again."
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleQuickPrompt = (prompt) => {
        setInput(prompt);
    };

    const openPreview = (imageUrl) => {
        const fullUrl = imageUrl.startsWith('/static') ? `${API_BASE_URL}${imageUrl}` : imageUrl;
        setSelectedImage(fullUrl);
        setPreviewModalOpen(true);
    };

    const openFeedback = (imageUrl) => {
        const fullUrl = imageUrl.startsWith('/static') ? `${API_BASE_URL}${imageUrl}` : imageUrl;
        setSelectedImage(fullUrl);
        setFeedbackModalOpen(true);
    };

    const handleEditConfirm = (file) => {
        setFiles(prev => [...prev, file]);
        setPreviewModalOpen(false);
        fileInputRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSelectImage = async (imageUrl) => {
        try {
            const fullUrl = imageUrl.startsWith('/static') ? `${API_BASE_URL}${imageUrl}` : imageUrl;
            const response = await fetch(fullUrl);
            const blob = await response.blob();
            const filename = `selected-image-${Date.now()}.png`;
            const file = new File([blob], filename, { type: blob.type });

            setFiles(prev => {
                if (prev.length >= 3) {
                    alert("You can only select up to 3 images.");
                    return prev;
                }
                const newFiles = [...prev, file];
                setImagePrompts(prevPrompts => ({
                    ...prevPrompts,
                    [newFiles.length - 1]: ""
                }));
                return newFiles;
            });
        } catch (error) {
            console.error("Error selecting image:", error);
            alert("Failed to select image. Please try again.");
        }
    };

    const [isListening, setIsListening] = useState(false);

    const handleVoiceInput = () => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert("Voice input is not supported in this browser.");
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setIsListening(true);
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInput(prev => prev + (prev ? ' ' : '') + transcript);
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.start();
    };

    const { user } = useUser();
    const isAdmin = user?.publicMetadata?.role === 'admin';

    return (
        <div id="chatbot-container">
            <div id="chat-header">
                <div className="header-left">
                    {!sidebarOpen && (
                        <button className="icon-btn" onClick={toggleSidebar} style={{ marginRight: '10px' }}>
                            <PanelLeft size={20} />
                        </button>
                    )}
                    <span className="header-title">Cynx AI</span>
                </div>
                <div className="header-right">
                    {isAdmin && (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            background: 'rgba(255, 215, 0, 0.15)',
                            color: '#FFD700',
                            padding: '4px 10px',
                            borderRadius: '20px',
                            marginRight: '15px',
                            border: '1px solid rgba(255, 215, 0, 0.3)',
                            fontSize: '0.8rem',
                            fontWeight: '600'
                        }} title="Administrator">
                            <ShieldCheck size={16} style={{ marginRight: '5px' }} />
                            <span>ADMIN</span>
                        </div>
                    )}
                    <button className="icon-btn" onClick={() => setFavouritesModalOpen(true)} title="Favourites" style={{ marginRight: '5px' }}><Heart size={20} /></button>
                    <button className="icon-btn" onClick={() => setHistoryModalOpen(true)} title="History" style={{ marginRight: '5px' }}><History size={20} /></button>
                    <UserButton />
                </div>
            </div>

            <div id="chat-messages" ref={messagesContainerRef}>
                {messages.length === 0 && (
                    <>
                        <div id="chat-welcome-heading">
                            <div className="welcome-title animated-gradient-text">
                                Cynx AI // Imagine. Generate.
                            </div>
                            <div className="welcome-subtitle animated-gradient-text">
                                What Would You Like To Know?
                            </div>
                        </div>

                        <div className="quick-prompts">
                            <div className="quick-prompt-card" onClick={() => handleQuickPrompt('Are there any special carving instructions for the wedding centerpiece?')}>
                                <div className="quick-prompt-text">Are there any special carving instructions for the wedding centerpiece?</div>
                                <div className="quick-prompt-icon-container">
                                    <Lightbulb size={18} />
                                </div>
                            </div>
                            <div className="quick-prompt-card" onClick={() => handleQuickPrompt('What block size and weight of ice should I use for the dragon sculpture design?')}>
                                <div className="quick-prompt-text">What block size and weight of ice should I use for the dragon sculpture design?</div>
                                <div className="quick-prompt-icon-container">
                                    <Lightbulb size={18} />
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {messages.map((msg, index) => (
                    <div key={index} className={`message ${msg.role === 'user' ? 'user-message' : 'bot-message'}`}>
                        <div className="message-avatar">
                            <img src={msg.role === 'user' ? userImage : reactLogo} alt={msg.role}
                                onError={(e) => e.target.src = 'https://placehold.co/40x40?text=U'} />
                        </div>
                        <div className="message-content">
                            {msg.content && <div className="message-bubble">{msg.content}</div>}

                            {msg.images && msg.images.map((img, i) => (
                                <img key={i} src={img} alt="User upload" className="chat-image" style={{ maxWidth: '200px' }} />
                            ))}

                            {msg.image && (
                                <div className="bot-image-container">
                                    <img
                                        src={msg.image.startsWith('/static') ? `${API_BASE_URL}${msg.image}` : msg.image}
                                        alt="Generated"
                                        className="chat-image"
                                        onClick={() => openPreview(msg.image)}
                                    />
                                    <div className="image-actions">
                                        <button className="action-btn" onClick={() => handleSelectImage(msg.image)}>
                                            <Edit2 size={14} /> <span>Select</span>
                                        </button>
                                        <button className="action-btn" onClick={() => { }}>
                                            <Video size={14} /> <span>Create Video</span>
                                        </button>
                                        <button className="action-btn" onClick={() => openPreview(msg.image)}>
                                            <Wand2 size={14} /> <span>Expand/Edit</span>
                                        </button>
                                        <button className="action-btn" onClick={() => openFeedback(msg.image)}>
                                            <ThumbsUp size={14} /> <span>Rate</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="message bot-message">
                        <div className="message-avatar"><img src={reactLogo} alt="Bot" /></div>
                        <div className="message-bubble">
                            <div className="typing-indicator">
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div id="chat-input-container">
                {isTemplateLoading && (
                    <div className="template-loading-overlay">
                        <div className="spinner-container">
                            <div className="loading-spinner"></div>
                            <span>Loading Template...</span>
                        </div>
                    </div>
                )}
                <div className="input-wrapper">
                    {files.length > 0 && (
                        <div className="input-previews">
                            {files.map((file, index) => (
                                <div key={index} className="preview-thumb-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginRight: '10px' }}>
                                    <div className="preview-thumb">
                                        <img src={URL.createObjectURL(file)} alt="preview" />
                                        <div className="preview-remove" onClick={() => removeFile(index)}>×</div>
                                    </div>
                                    <input
                                        type="text"
                                        className="image-prompt-input"
                                        placeholder={`Prompt for Image ${index + 1}`}
                                        value={imagePrompts[index] || ''}
                                        onChange={(e) => handleImagePromptChange(index, e.target.value)}
                                        style={{
                                            marginTop: '5px',
                                            padding: '4px',
                                            fontSize: '10px',
                                            width: '80px',
                                            borderRadius: '4px',
                                            border: '1px solid #444',
                                            background: '#222',
                                            color: '#fff'
                                        }}
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="input-top-row">
                        <Sparkles className="input-sparkle-icon" size={20} />
                        <textarea
                            className="input-field"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSubmit();
                                }
                            }}
                            placeholder="Describe your ice sculpture..."
                            rows={1}
                        />
                    </div>

                    <div className="input-bottom-row">
                        <div className="input-tools-left">
                            <button className="tool-btn" onClick={() => fileInputRef.current.click()} title="Upload Image">
                                <ImageIcon size={20} />
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                multiple
                                accept="image/*"
                                style={{ display: 'none' }}
                            />

                            <AspectRatioSelector
                                value={aspectRatio}
                                onChange={setAspectRatio}
                            />

                            <ResolutionSelector
                                value={resolution}
                                onChange={setResolution}
                            />
                        </div>

                        <div className="input-tools-right">
                            <button
                                className={`tool-btn ${isListening ? 'listening' : ''}`}
                                onClick={handleVoiceInput}
                                title="Voice Input"
                                style={{ color: isListening ? '#ff4b4b' : 'inherit' }}
                            >
                                <Mic size={20} className={isListening ? 'pulse' : ''} />
                            </button>
                            <button
                                className="send-btn"
                                onClick={handleSubmit}
                                disabled={(!input.trim() && files.length === 0) || (currentIceCube && files.length < 2)}
                            >
                                <span>Send</span>
                                <Send size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <FeedbackModal
                isOpen={feedbackModalOpen}
                onClose={() => setFeedbackModalOpen(false)}
                imageUrl={selectedImage}
            />

            <ImagePreviewModal
                isOpen={previewModalOpen}
                onClose={() => setPreviewModalOpen(false)}
                imageUrl={selectedImage}
                onConfirmEdit={handleEditConfirm}
            />

            <HistoryModal
                isOpen={historyModalOpen}
                onClose={() => setHistoryModalOpen(false)}
                onSelectImage={(url) => {
                    setHistoryModalOpen(false);
                    openPreview(url);
                }}
            />

            <FavouritesModal
                isOpen={favouritesModalOpen}
                onClose={() => setFavouritesModalOpen(false)}
                onSelectImage={(url) => {
                    setFavouritesModalOpen(false);
                    openPreview(url);
                }}
            />
        </div>
    );
};

export default ChatInterface;

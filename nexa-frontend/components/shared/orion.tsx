"use client";

import React, { useState, useEffect, useRef } from 'react';
import  BASE_URL from '../../app/api';
// --------------- SVG Icons for Premium Look (Lucide-React Style) ---------------

const Compass = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10"></circle>
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
    </svg>
);

const SquarePen = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
        <path d="M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"></path>
    </svg>
);

const History = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
        <path d="M3 3v5h5"></path>
        <path d="M12 7v5l4 2"></path>
    </svg>
);

const X = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);

const Send = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="m22 2-7 20-4-9-9-4Z"></path>
        <path d="M22 2 11 13"></path>
    </svg>
);

// --------------- Loading Bubble Component ---------------
const LoadingBubble = () => (
    <div className="flex items-end gap-2 justify-start">
        <Compass className="w-6 h-6 text-gray-400 flex-shrink-0" />
        <div className="max-w-[80%] p-3 rounded-2xl rounded-bl-lg bg-gray-200">
            <div className="flex items-center justify-center space-x-1">
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></div>
            </div>
        </div>
    </div>
);


// --------------- Orion Agent Component ---------------

const OrionAgent = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: "Hello! I'm Orion, your personal travel guide. How can I make your journey unforgettable today?", sender: 'orion' },
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const toggleOpen = () => {
        setIsOpen(!isOpen);
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (inputValue.trim() === '' || isLoading) return;

        const newUserMessage = {
            id: Date.now(),
            text: inputValue,
            sender: 'user'
        };

        setMessages(prev => [...prev, newUserMessage]);
        setInputValue('');
        setIsLoading(true);

        try {
            const apiKey = ""; // Canvas will provide this
            const apiUrl = `${BASE_URL}/orion?api_key=${apiKey}`;

            const systemPrompt = "You are Orion, a friendly, eloquent, and expert travel companion. Your goal is to help users plan their travel. Be conversational, helpful, and provide concise, useful information. You are integrated into a travel booking website.";

            const payload = {
                contents: [{ parts: [{ text: inputValue }] }],
                systemInstruction: {
                    parts: [{ text: systemPrompt }]
                },
            };
            
            let response;
            let retries = 3;
            for (let i = 0; i < retries; i++) {
                response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (response.ok) break;
                await new Promise(res => setTimeout(res, 1000 * (i + 1)));
            }

            if (!response || !response.ok) {
                throw new Error(`API request failed with status ${response?.status}`);
            }

            const result = await response.json();
            const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

            if (text) {
                const newOrionMessage = {
                    id: Date.now() + 1,
                    text: text,
                    sender: 'orion'
                };
                setMessages(prev => [...prev, newOrionMessage]);
            } else {
                throw new Error("Invalid response structure from API.");
            }

        } catch (error) {
            console.error("Error calling Gemini API:", error);
            const errorMessage = {
                id: Date.now() + 1,
                text: "I'm sorry, I seem to be having trouble connecting. Please try again in a moment.",
                sender: 'orion'
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleNewChat = () => {
        setMessages([
             { id: 1, text: "Hello! I'm Orion, your personal travel guide. How can I make your journey unforgettable today?", sender: 'orion' },
        ]);
    }

    return (
        <div className="fixed bottom-6 right-6 z-30 font-sans">
            {/* Chat Window */}
            {isOpen && (
                <div
                    className={`
                        w-[calc(100vw-48px)] max-w-md h-[70vh] max-h-[600px]
                        bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl shadow-gray-900/10
                        flex flex-col
                        transition-all duration-500 ease-in-out
                        opacity-100 translate-y-0
                    `}
                >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
                    <div>
                        <h2 className="text-lg font-serif font-medium text-gray-800">Orion</h2>
                        <p className="text-xs text-gray-500">Your personal travel guide</p>
                    </div>
                    <div className="flex items-center space-x-1 text-gray-500">
                        <button onClick={handleNewChat} className="p-2 rounded-full hover:bg-gray-200/70 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400">
                           <SquarePen className="w-5 h-5" />
                        </button>
                        <button className="p-2 rounded-full hover:bg-gray-200/70 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400">
                           <History className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Chat Body */}
                <div className="flex-grow p-4 overflow-y-auto space-y-4">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                           {msg.sender === 'orion' && <Compass className="w-6 h-6 text-gray-400 flex-shrink-0" /> }
                           <div className={`
                                max-w-[80%] p-3 rounded-2xl
                                ${msg.sender === 'user'
                                    ? 'bg-blue-500 text-white rounded-br-lg'
                                    : 'bg-gray-100 text-gray-800 rounded-bl-lg'
                                }
                            `}>
                                <p className="text-sm leading-relaxed">{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    {isLoading && <LoadingBubble />}
                    <div ref={chatEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 border-t border-gray-200 flex-shrink-0">
                    <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="Ask Orion..."
                            className="w-full bg-gray-100 border border-gray-200 rounded-full py-2.5 px-4 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
                        />
                        <button
                            type="submit"
                            className="bg-blue-500 rounded-full p-3 text-white hover:bg-blue-600 transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-500 disabled:opacity-50 disabled:scale-100 disabled:bg-blue-400"
                            disabled={!inputValue.trim() || isLoading}
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </form>
                </div>
            </div>
            )}

            {/* Floating Toggle Button */}
            <button
                onClick={toggleOpen}
                className={`
                    absolute bottom-0 right-0
                    w-16 h-16 bg-gradient-to-br from-white to-gray-100 rounded-full
                    flex items-center justify-center text-gray-700
                    shadow-lg shadow-gray-400/30
                    transition-all duration-300 ease-in-out transform
                    hover:scale-110 hover:shadow-xl focus:outline-none
                    focus:ring-4 focus:ring-blue-400/50
                `}
                aria-label="Toggle Orion Chat"
            >
                <div className="transition-transform duration-500 ease-in-out" style={{ transform: isOpen ? 'rotate(180deg) scale(0.75)' : 'rotate(0deg) scale(1)' }}>
                    {isOpen ? <X className="w-6 h-6" /> : <Compass className="w-7 h-7" />}
                </div>
            </button>
        </div>
    );
};
export default OrionAgent;
"use client";

import { useState, useEffect, useRef } from "react";
import { Mic, Send, Bot, User } from "lucide-react";
import styles from "./page.module.css";

interface Message {
    role: "user" | "model";
    content: string;
}

export default function ChatPage() {
    const [messages, setMessages] = useState<Message[]>([
        { role: "model", content: "Hello! I'm your AI Agronomist partner. How can I help you with your farm today?" }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage = { role: "user" as const, content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setLoading(true);

        try {
            // Prepare history for API (exclude the very last user message we just added locally for display, 
            // but actually the API expects full history or we manage it. 
            // Let's send previous history + new message to API logic if needed, 
            // but here we just send history array and new message separate or combined.
            // My API route implementation expects `history` and `message`.

            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    history: messages,
                    message: input
                }),
            });

            if (!res.ok) throw new Error("Failed to send");

            const data = await res.json();
            setMessages(prev => [...prev, { role: "model", content: data.text }]);

            // Simple TTS for "Voice Interface" feel
            speak(data.text);

        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, { role: "model", content: "I'm having trouble connecting right now. Please try again." }]);
        } finally {
            setLoading(false);
        }
    };

    const toggleVoice = () => {
        if (!('webkitSpeechRecognition' in window)) {
            alert("Voice input is not supported in this browser.");
            return;
        }

        if (isListening) {
            setIsListening(false);
            return;
        }

        setIsListening(true);
        // @ts-expect-error - webkitSpeechRecognition is not standard yet
        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
            const text = event.results[0][0].transcript;
            setInput(text);
            setIsListening(false);
        };

        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);

        recognition.start();
    };

    const speak = (text: string) => {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            window.speechSynthesis.speak(utterance);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1>The Partner</h1>
                <p>Ask me anything about your crops, weather, or pest management.</p>
            </header>

            <div className={styles.chatWindow}>
                <div className={styles.messages}>
                    {messages.map((m, i) => (
                        <div key={i} className={`${styles.message} ${m.role === "user" ? styles.user : styles.model}`}>
                            <div className={styles.avatar}>
                                {m.role === "user" ? <User size={20} /> : <Bot size={20} />}
                            </div>
                            <div className={styles.bubble}>
                                {m.content}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className={`${styles.message} ${styles.model}`}>
                            <div className={styles.avatar}><Bot size={20} /></div>
                            <div className={styles.bubble}>...</div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div className={styles.inputArea}>
                    <button
                        className={`${styles.micBtn} ${isListening ? styles.listening : ''}`}
                        onClick={toggleVoice}
                        title="Voice Input"
                    >
                        <Mic />
                    </button>
                    <input
                        type="text"
                        className={styles.input}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        placeholder="Type your question..."
                        disabled={loading}
                    />
                    <button
                        className={styles.sendBtn}
                        onClick={handleSend}
                        disabled={loading || !input.trim()}
                    >
                        <Send />
                    </button>
                </div>
            </div>
        </div>
    );
}

"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUp, Check, Clipboard, Compass, Lightbulb, MessageCircle, Plus, Sparkles, WandSparkles } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
const suggestions = [
  { icon: Lightbulb, title: "Explain something", prompt: "Explain how compound interest works, with a simple example." },
  { icon: Compass, title: "Plan an adventure", prompt: "Help me plan a relaxed weekend in a city I've never visited." },
  { icon: WandSparkles, title: "Get creative", prompt: "Give me five imaginative writing prompts about small acts of kindness." },
  { icon: MessageCircle, title: "Think it through", prompt: "How can I build a daily reading habit that actually sticks?" },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  async function send(text = input) {
    const content = text.trim();
    if (!content || loading) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next); setInput(""); setError(""); setLoading(true);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "I couldn't send that. Please try again.");
      setMessages([...next, { role: "assistant", content: data.content }]);
    } catch (err) {
      setMessages(next);
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally { setLoading(false); inputRef.current?.focus(); }
  }

  function onSubmit(event: FormEvent) { event.preventDefault(); void send(); }
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }
  function newChat() { setMessages([]); setInput(""); setError(""); inputRef.current?.focus(); }
  async function copy(text: string, index: number) {
    await navigator.clipboard.writeText(text); setCopied(index); window.setTimeout(() => setCopied(null), 1500);
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(e) => { e.preventDefault(); newChat(); }} aria-label="Atlas home">
          <span className="brand-mark"><Sparkles size={19} strokeWidth={2.1} /></span><span>atlas</span>
        </a>
        <button className="new-chat" onClick={newChat}><Plus size={17} /> <span>New conversation</span><kbd>⌘ K</kbd></button>
        <div className="side-label">YOUR SPACE</div>
        <div className="empty-history"><span className="history-icon"><MessageCircle size={16}/></span><span>Your conversations<br/>will show up here</span></div>
        <div className="sidebar-bottom"><span className="status-dot"/> Thoughtful AI, always here</div>
      </aside>

      <section className="workspace">
        <header className="topbar"><div className="model-pill"><span className="model-dot"/> Atlas <span className="pill-divider">/</span> General assistant</div><div className="topbar-right"><span className="online-mark"/> Ready to explore</div></header>
        <div className="chat-scroll">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-orb"><Sparkles size={22}/></div>
              <div className="eyebrow"><span/> A LITTLE CURIOSITY GOES A LONG WAY</div>
              <h1>Good questions<br/>lead <em>somewhere.</em></h1>
              <p className="intro">A thought, a challenge, a half-formed idea.<br/>Whatever’s on your mind, let’s start there.</p>
              <div className="suggestion-grid">
                {suggestions.map(({ icon: Icon, title, prompt }, i) => <button key={title} className="suggestion" onClick={() => void send(prompt)} style={{ animationDelay: `${i * 70}ms` }}><span className="suggestion-icon"><Icon size={17}/></span><span className="suggestion-text"><strong>{title}</strong><span>{i === 0 ? "Make the complex feel simple" : i === 1 ? "Turn a daydream into a plan" : i === 2 ? "Find a fresh starting point" : "Untangle a thought together"}</span></span><span className="suggestion-arrow">↗</span></button>)}
              </div>
            </div>
          ) : (
            <div className="conversation">
              <div className="conversation-date">TODAY <span/> A NEW PERSPECTIVE</div>
              {messages.map((message, i) => <article key={i} className={`message ${message.role}`}>
                {message.role === "assistant" && <div className="avatar"><Sparkles size={14}/></div>}
                <div className="message-body">
                  {message.role === "user" ? <div className="user-bubble">{message.content}</div> : <><div className="assistant-label">ATLAS <span>·</span> JUST NOW</div><div className="markdown"><ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown></div><button className="copy-button" onClick={() => void copy(message.content, i)}>{copied === i ? <Check size={13}/> : <Clipboard size={13}/>} {copied === i ? "Copied" : "Copy"}</button></>}
                </div>
              </article>)}
              {loading && <article className="message assistant"><div className="avatar"><Sparkles size={14}/></div><div className="message-body"><div className="assistant-label">ATLAS <span>·</span> THINKING</div><div className="typing"><i/><i/><i/></div></div></article>}
              {error && <div className="error-card"><span>Hmm, a small detour.</span><p>{error}</p><button onClick={() => { const last = messages.at(-1); if (last?.role === "user") { setMessages(messages.slice(0, -1)); void send(last.content); } }}>Try again ↗</button></div>}
              <div ref={endRef}/>
            </div>
          )}
        </div>
        <footer className="composer-area">
          <form className="composer" onSubmit={onSubmit}>
            <textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown} placeholder="Ask anything, or just start thinking out loud…" rows={1} maxLength={4000} aria-label="Message Atlas" />
            <div className="composer-bottom"><span className="composer-hint">A little context helps <b>·</b> <kbd>↵</kbd> to send <kbd>⇧ ↵</kbd> for a new line</span><button type="submit" className="send-button" disabled={!input.trim() || loading} aria-label="Send message"><ArrowUp size={17}/></button></div>
          </form>
          <div className="disclaimer">Atlas can make mistakes. Trust your judgment on the important things.</div>
        </footer>
      </section>
    </main>
  );
}

import { useEffect, useRef, useState } from "react";
import { Bot, Send, Plus, ShieldCheck, FileText, Sparkles, LoaderCircle } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const suggestions = [
  "What is the minimum fixed deposit amount?",
  "How long does a failed UPI payment reversal take?",
  "What are the personal loan foreclosure charges?",
  "Which documents are accepted for KYC?"
];

export default function App() {
  const [messages, setMessages] = useState([{
    role: "assistant",
    content: "Hello! I'm the FinBase AI support assistant. Ask me about fixed deposits, UPI, credit cards, savings accounts, personal loans, or KYC.",
    sources: []
  }]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const conversationId = useRef(crypto.randomUUID());

  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), [messages, loading]);

  async function send(text = question) {
    const value = text.trim();
    if (!value || loading) return;
    setError("");
    setQuestion("");
    setMessages(old => [...old, { role: "user", content: value }]);
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: value, conversation_id: conversationId.current })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "The server could not process your question.");
      setMessages(old => [...old, {
        role: "assistant", content: data.answer, sources: data.sources || [], grounded: data.grounded
      }]);
    } catch (err) {
      setError(err.message || "Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  function resetChat() {
    conversationId.current = crypto.randomUUID();
    setMessages([{ role: "assistant", content: "New conversation started. What would you like to know about FinBase?", sources: [] }]);
    setError("");
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><ShieldCheck size={22}/></div><div><b>FinBase</b><small>FINANCIAL SUPPORT</small></div></div>
      <button className="new-chat" onClick={resetChat}><Plus size={17}/> New conversation</button>
      <div className="side-label">KNOWLEDGE AREAS</div>
      {["Fixed Deposits", "Payments & UPI", "Credit Cards", "Savings & Banking", "Personal Loans", "KYC & Security"].map((x, i) =>
        <div className="nav-item" key={x}><span className="nav-dot">{["◈","↗","▣","◉","₹","✓"][i]}</span>{x}</div>
      )}
      <div className="sidebar-bottom"><div className="secure"><ShieldCheck size={16}/><span>Knowledge-grounded answers</span></div><small>FinBase AI Assistant · Demo</small></div>
    </aside>

    <main className="main">
      <header className="topbar"><div><div className="mobile-brand">FinBase Support</div><span className="status-dot"></span><span className="online">AI assistant online</span></div><div className="top-right"><span className="top-pill"><ShieldCheck size={14}/> RAG-powered</span></div></header>
      <section className="chat-wrap">
        <div className="welcome">
          <div className="welcome-icon"><Sparkles size={23}/></div>
          <p className="eyebrow">FINBASE CUSTOMER CARE</p>
          <h1>How can we help<br/><span>you today?</span></h1>
          <p className="welcome-sub">Ask a question about your financial products. Answers are grounded in the FinBase knowledge base and include source references.</p>
          <div className="suggestions">{suggestions.map(s => <button key={s} onClick={() => send(s)}>{s}<span>↗</span></button>)}</div>
        </div>

        <div className="messages">
          {messages.map((m, i) => <div className={`message-row ${m.role}`} key={i}>
            <div className={`avatar ${m.role}`}>{m.role === "assistant" ? <Bot size={18}/> : "You"}</div>
            <div className="message-body"><div className="message-name">{m.role === "assistant" ? "FinBase Assistant" : "You"}</div>
              <div className="bubble">{m.content}</div>
              {m.sources?.length > 0 && <div className="sources"><div className="source-title"><FileText size={14}/> SOURCES USED</div>
                {m.sources.map((s, j) => <div className="source-card" key={j}><div><b>{s.document}</b><span>{s.section}</span></div><small>Page {s.page}</small></div>)}
              </div>}
              {m.grounded === false && m.sources?.length > 0 && <small className="notice">Retrieved context shown; configure the LLM API key for generated answers.</small>}
            </div>
          </div>)}
          {loading && <div className="message-row assistant"><div className="avatar assistant"><Bot size={18}/></div><div className="message-body"><div className="message-name">FinBase Assistant</div><div className="bubble loading"><LoaderCircle className="spin" size={16}/> Searching knowledge base…</div></div></div>}
          {error && <div className="error-box">{error}</div>}
          <div ref={bottomRef}/>
        </div>
      </section>
      <div className="composer-area"><form className="composer" onSubmit={e => { e.preventDefault(); send(); }}>
        <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask about rates, fees, transactions, loans..." disabled={loading}/>
        <button type="submit" disabled={!question.trim() || loading} aria-label="Send question"><Send size={18}/></button>
      </form><div className="disclaimer">AI-generated responses are informational. Always verify important financial decisions with FinBase support.</div></div>
    </main>
  </div>;
}

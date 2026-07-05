import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const clearChat = () => {
    setMessages([]);
    setMessage("");
  };

  const sendMessage = async () => {
    if (message.trim() === "" || loading) return;

    const currentMessage = message;

    const updatedMessages = [
      ...messages,
      { role: "user", text: currentMessage },
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("https://ai-chatbot-ut1m.onrender.com/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      if (!response.ok) {
        throw new Error("Backend returned an error");
      }

      const data = await response.json();

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: "ai",
          text: data.reply,
        },
      ]);
    } catch (error) {
      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: "ai",
          text: "Sorry, something went wrong. Please try again.",
        },
      ]);

      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div className="app">
      <div className="chatbot-container">
        <header className="chat-header">
          <div>
            <h1>AI Chatbot</h1>
            <p>Powered by Generative AI</p>
          </div>

          <button
            className="clear-button"
            onClick={clearChat}
            disabled={loading || messages.length === 0}
          >
            New Chat
          </button>
        </header>

        <main className="chat-messages">
          {messages.length === 0 && (
            <div className="welcome-message">
              <h2>Hello! 👋</h2>
              <p>Ask me anything to start a conversation.</p>
            </div>
          )}

          {messages.map((chatMessage, index) => (
            <div
              key={index}
              className={`message-row ${chatMessage.role}`}
            >
              <div className="message-bubble">
                {chatMessage.role === "ai" ? (
                  <ReactMarkdown>
                    {chatMessage.text}
                  </ReactMarkdown>
                ) : (
                  chatMessage.text
                )}
              </div>
            </div>
          ))}
          {loading && (
  <div className="message-row ai">
    <div className="message-bubble typing-indicator">
      <span></span>
      <span></span>
      <span></span>
    </div>
  </div>
)}

         

          <div ref={messagesEndRef}></div>
        </main>

        <div className="chat-input-area">
          <input
            type="text"
            placeholder="Type your message..."
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={handleKeyDown}
          />

          <button onClick={sendMessage} disabled={loading}>
            {loading ? "..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
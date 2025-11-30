import { useState, useEffect } from 'react';
import CredentialsForm from './components/CredentialsForm.jsx';
import { initializeAppCheckRefresh } from './services/appCheck.js';
import './App.css';

function App() {
  const [chatId, setChatId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    // Extract chatId from URL
    const params = new URLSearchParams(window.location.search);
    setChatId(params.get('chatId'));

    // Initialize App Check token refresh
    initializeAppCheckRefresh();
  }, []);

  const handleSuccess = (text) => {
    setMessage({ type: 'success', text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleError = (text) => {
    setMessage({ type: 'error', text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  if (!chatId) {
    return (
      <div className="error-container">
        <div className="message error">
          Missing chatId parameter. Please provide ?chatId=xxx in the URL.
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="header">
        <h1>Store Credentials</h1>
      </div>

      <div className="chat-id-info">
        <p>Chat ID: <strong>{chatId}</strong></p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <CredentialsForm
        chatId={chatId}
        onSuccess={handleSuccess}
        onError={handleError}
      />
    </div>
  );
}

export default App;


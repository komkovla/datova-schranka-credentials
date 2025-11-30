import { useState } from 'react';
import { storeCredentials } from '../services/api.js';
import './CredentialsForm.css';

export default function CredentialsForm({ chatId, onSuccess, onError }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!login.trim() || !password.trim()) {
      onError?.('Please fill in both login and password fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await storeCredentials(chatId, login, password);
      onSuccess?.('Credentials stored successfully!');
      setLogin('');
      setPassword('');
    } catch (error) {
      onError?.(error.message || 'Failed to store credentials');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="credentials-form">
      <div className="form-group">
        <label htmlFor="login">Login</label>
        <input
          id="login"
          type="text"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          placeholder="Enter login"
          disabled={isSubmitting}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          disabled={isSubmitting}
          required
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="submit-button"
      >
        {isSubmitting ? 'Storing...' : 'Store Credentials'}
      </button>
    </form>
  );
}


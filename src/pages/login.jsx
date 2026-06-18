import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    // placeholder: perform auth then navigate
    console.log('Signing in', { email });
    // For now, just navigate to dashboard
    navigate('/');
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h2>Sign in to MyPlanner</h2>
        <p className="muted">Enter your account details or use a social sign in</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} required />
          </label>
          <div className="form-actions">
            <button className="primary" type="submit">Sign in</button>
          </div>
        </form>

        <div className="divider">Or continue with</div>

        <div className="social-row">
          <button className="social-btn google" type="button" onClick={()=>alert('Google sign-in not implemented')}>
            <svg width="18" height="18" viewBox="0 0 533.5 544.3" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path fill="#4285f4" d="M533.5 278.4c0-18.5-1.5-37.3-4.7-55.2H272v104.6h146.9c-6.3 34.2-25.1 63.2-53.6 82.6v68.6h86.6c50.7-46.7 82.6-115.6 82.6-200.6z"/>
              <path fill="#34a853" d="M272 544.3c72.7 0 133.8-24.1 178.4-65.6l-86.6-68.6c-24.1 16.2-55 25.8-91.8 25.8-70.6 0-130.4-47.7-151.8-111.8H32.6v70.4C77.2 488.5 168.6 544.3 272 544.3z"/>
              <path fill="#fbbc04" d="M120.2 322.1c-10.6-31.8-10.6-66 0-97.8V153.9H32.6c-38.9 76.6-38.9 167.8 0 244.4l87.6-76.2z"/>
              <path fill="#ea4335" d="M272 109.7c39.6 0 75.1 13.6 103 40.4l77.4-77.4C405.9 24.9 345 0 272 0 168.6 0 77.2 55.8 32.6 153.9l87.6 70.4C141.6 157.4 201.4 109.7 272 109.7z"/>
            </svg>
            <span>Google</span>
          </button>
        </div>

        <div className="muted" style={{ marginTop: 12 }}>Don't have an account? <a href="#">Sign up</a></div>
      </div>
    </div>
  );
}

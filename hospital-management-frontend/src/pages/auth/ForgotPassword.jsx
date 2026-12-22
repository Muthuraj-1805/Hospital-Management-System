import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail } from 'react-icons/fi';
import { forgotPassword } from '../../api/authApi';
import Button from '../../components/ui/Button';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { data } = await forgotPassword({ email });
      // TODO: connect the backend email template and resend flow if the server contract changes.
      setMessage(typeof data === 'string' ? data : 'Password reset email sent successfully.');
    } catch (forgotError) {
      setMessage(forgotError?.response?.data || 'Unable to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center min-vh-100 align-items-center">
        <div className="col-12 col-md-8 col-lg-6">
          <div className="card shadow border-0">
            <div className="card-body p-4 p-md-5">
              <h1 className="h3 fw-bold mb-2">Forgot password</h1>
              <p className="text-muted">Request an OTP to the email registered in the backend.</p>
              {message && <div className="alert alert-info">{message}</div>}
              <form onSubmit={handleSubmit} className="d-grid gap-3">
                <div>
                  <label className="form-label">Email</label>
                  <div className="input-group input-group-lg">
                    <span className="input-group-text"><FiMail /></span>
                    <input className="form-control" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
                  </div>
                </div>
                <Button type="submit" className="btn-lg" disabled={loading}>
                  {loading ? 'Sending...' : 'Send OTP'}
                </Button>
              </form>
              <div className="mt-3">
                <Link to="/login">Back to login</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

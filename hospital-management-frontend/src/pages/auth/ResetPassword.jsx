import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiShield } from 'react-icons/fi';
import { resetPassword } from '../../api/authApi';
import Button from '../../components/ui/Button';

export default function ResetPassword() {
  const [form, setForm] = useState({ otp: '', newPwd: '', confirmPwd: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { data } = await resetPassword(form);
      // TODO: keep this form aligned with the backend OTP session contract if it changes.
      setMessage(typeof data === 'string' ? data : 'Password reset successfully.');
    } catch (resetError) {
      setMessage(resetError?.response?.data || 'Unable to reset password.');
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
              <h1 className="h3 fw-bold mb-2">Reset password</h1>
              <p className="text-muted">Enter the OTP received from the backend email flow.</p>
              {message && <div className="alert alert-info">{message}</div>}
              <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-12">
                  <label className="form-label">OTP</label>
                  <div className="input-group input-group-lg">
                    <span className="input-group-text"><FiShield /></span>
                    <input className="form-control" name="otp" value={form.otp} onChange={handleChange} required />
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label">New Password</label>
                  <input className="form-control form-control-lg" type="password" name="newPwd" value={form.newPwd} onChange={handleChange} required />
                </div>
                <div className="col-12">
                  <label className="form-label">Confirm Password</label>
                  <input className="form-control form-control-lg" type="password" name="confirmPwd" value={form.confirmPwd} onChange={handleChange} required />
                </div>
                <div className="col-12">
                  <Button type="submit" className="btn-lg w-100" disabled={loading}>
                    {loading ? 'Resetting...' : 'Reset Password'}
                  </Button>
                </div>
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

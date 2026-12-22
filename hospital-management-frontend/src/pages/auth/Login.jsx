import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiLogIn } from 'react-icons/fi';
import { login } from '../../api/authApi';
import useAuth from '../../hooks/useAuth';
import Button from '../../components/ui/Button';

export default function Login() {
  const [form, setForm] = useState({ email: '', pwd: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const auth = useAuth();
  const navigate = useNavigate();

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data } = await login(form);
      // TODO: extend the login flow with role-based session claims if the backend adds them later.
      auth.login(data.user, data.dashboardUrl);
      navigate(data.dashboardUrl, { replace: true });
    } catch (loginError) {
      setError(loginError?.response?.data || 'Unable to log in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="container py-5">
        <div className="row justify-content-center align-items-center min-vh-100 py-4">
          <div className="col-12 col-lg-10 col-xl-9">
            <div className="row g-0 shadow-lg rounded-4 overflow-hidden bg-white">
              <div className="col-lg-5 auth-panel text-white p-4 p-md-5 d-flex flex-column justify-content-between">
                <div>
                  <div className="badge text-bg-light text-primary rounded-pill mb-3">Hospital Management System</div>
                  <h1 className="display-6 fw-bold mb-3">Welcome back</h1>
                  <p className="opacity-75 mb-0">
                    Sign in to manage doctors, review schedules, and navigate to the correct dashboard automatically.
                  </p>
                </div>
                <div className="small opacity-75 mt-4">Secure access for doctors, technicians, patients, and units.</div>
              </div>

              <div className="col-lg-7 p-4 p-md-5">
                <div className="mb-4">
                  <h2 className="h3 fw-bold mb-2">Login</h2>
                  <p className="text-muted mb-0">Use your registered email and password.</p>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                <form className="row g-3" onSubmit={handleSubmit}>
                  <div className="col-12">
                    <label className="form-label">Email</label>
                    <input className="form-control form-control-lg" type="email" name="email" value={form.email} onChange={handleChange} required />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Password</label>
                    <input className="form-control form-control-lg" type="password" name="pwd" value={form.pwd} onChange={handleChange} required />
                  </div>
                  <div className="col-12 d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <Link to="/forgot-password" className="text-decoration-none">
                      Forgot password?
                    </Link>
                    <Link to="/reset-password" className="text-decoration-none">
                      Reset password
                    </Link>
                  </div>
                  <div className="col-12">
                    <Button type="submit" className="w-100 btn-lg" disabled={loading}>
                      <FiLogIn className="me-2" />
                      {loading ? 'Signing in...' : 'Sign in'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

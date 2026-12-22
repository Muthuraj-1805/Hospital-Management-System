import { useState } from 'react';
import { createDoctor } from '../../api/doctorApi';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const initialState = {
  pic: null,
  docname: '',
  mobile: '',
  email: '',
  registerid: '',
  address: '',
  gender: '',
  specialization: '',
  otherservices: '',
  experience: '',
  qualification: '',
  department: '',
  hod: '',
  pwd: '',
  confirmPwd: '',
  declaration: false,
  startTime: '',
  endTime: '',
  role: 'doctor',
  availabledays: '',
  shifttype: '',
};

export default function RegisterDoctor() {
  const [form, setForm] = useState(initialState);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value, type, checked, files } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : type === 'file' ? files?.[0] ?? null : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        payload.append(key, value);
      }
    });

    try {
      const { data } = await createDoctor(payload);
      // TODO: add richer validation messages once the backend starts returning structured field errors.
      setMessage(`Doctor saved successfully: ${data?.docid || 'record created'}`);
      setForm(initialState);
    } catch (saveError) {
      setMessage(saveError?.response?.data || 'Unable to register doctor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      <Card title="Register Doctor" subtitle="Create a new doctor record in the hospital system.">
        {message && <div className="alert alert-info">{message}</div>}
        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label">Doctor Name</label>
            <input className="form-control" name="docname" value={form.docname} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label">Mobile</label>
            <input className="form-control" name="mobile" value={form.mobile} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label">Email</label>
            <input className="form-control" type="email" name="email" value={form.email} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label">Register ID</label>
            <input className="form-control" name="registerid" value={form.registerid} onChange={handleChange} required />
          </div>
          <div className="col-12">
            <label className="form-label">Address</label>
            <textarea className="form-control" name="address" rows="2" value={form.address} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Gender</label>
            <select className="form-select" name="gender" value={form.gender} onChange={handleChange} required>
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Specialization</label>
            <input className="form-control" name="specialization" value={form.specialization} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Other Services</label>
            <input className="form-control" name="otherservices" value={form.otherservices} onChange={handleChange} />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Experience</label>
            <input className="form-control" type="number" name="experience" value={form.experience} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Qualification</label>
            <input className="form-control" name="qualification" value={form.qualification} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Department</label>
            <input className="form-control" name="department" value={form.department} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">HOD</label>
            <input className="form-control" name="hod" value={form.hod} onChange={handleChange} />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Password</label>
            <input className="form-control" type="password" name="pwd" value={form.pwd} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Confirm Password</label>
            <input className="form-control" type="password" name="confirmPwd" value={form.confirmPwd} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Role</label>
            <select className="form-select" name="role" value={form.role} onChange={handleChange} required>
              <option value="doctor">doctor</option>
              <option value="technician">technician</option>
              <option value="units">units</option>
              <option value="patient">patient</option>
            </select>
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Start Time</label>
            <input className="form-control" type="time" name="startTime" value={form.startTime} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">End Time</label>
            <input className="form-control" type="time" name="endTime" value={form.endTime} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Available Days</label>
            <input className="form-control" name="availabledays" value={form.availabledays} onChange={handleChange} placeholder="Mon-Fri" required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Shift Type</label>
            <input className="form-control" name="shifttype" value={form.shifttype} onChange={handleChange} placeholder="Day / Night" required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Profile Picture</label>
            <input className="form-control" type="file" name="pic" accept="image/*" onChange={handleChange} required />
          </div>
          <div className="col-12">
            <div className="form-check">
              <input className="form-check-input" type="checkbox" name="declaration" checked={form.declaration} onChange={handleChange} id="declaration" />
              <label className="form-check-label" htmlFor="declaration">
                I confirm the above data is correct.
              </label>
            </div>
          </div>
          <div className="col-12">
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Doctor'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

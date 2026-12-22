import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getDoctorById, updateDoctor } from '../../api/doctorApi';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Loader from '../../components/common/Loader';

export default function EditDoctor() {
  const { docid } = useParams();
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const { data } = await getDoctorById(docid);
        setForm({
          pic: null,
          docname: data.docname || '',
          mobile: data.mobile || '',
          email: data.email || '',
          registerid: data.registerid || '',
          address: data.address || '',
          gender: data.gender || '',
          specialization: data.specialization || '',
          otherservices: data.otherservices || '',
          experience: data.experience || '',
          qualification: data.qualification || '',
          department: data.department || '',
          hod: data.hod || '',
          pwd: data.pwd || '',
          confirmPwd: data.confirmPwd || '',
          declaration: Boolean(data.declaration),
          startTime: data.startTime || '',
          endTime: data.endTime || '',
          role: data.role || 'doctor',
          availabledays: data.availabledays || '',
          shifttype: data.shifttype || '',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [docid]);

  const handleChange = (event) => {
    const { name, value, type, checked, files } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : type === 'file' ? files?.[0] ?? null : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'pic' && !value) {
        return;
      }
      payload.append(key, value);
    });

    try {
      await updateDoctor(docid, payload);
      // TODO: wire a richer confirmation state once the backend exposes update metadata.
      setMessage('Doctor updated successfully.');
    } catch (updateError) {
      setMessage(updateError?.response?.data || 'Unable to update doctor.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="container-fluid py-4">
        <Loader label="Loading doctor for edit..." />
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <Card title="Edit Doctor" subtitle="Update the existing doctor record from the backend.">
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
            <input className="form-control" name="availabledays" value={form.availabledays} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Shift Type</label>
            <input className="form-control" name="shifttype" value={form.shifttype} onChange={handleChange} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Profile Picture</label>
            <input className="form-control" type="file" name="pic" accept="image/*" onChange={handleChange} />
          </div>
          <div className="col-12">
            <div className="form-check">
              <input className="form-check-input" type="checkbox" name="declaration" checked={form.declaration} onChange={handleChange} id="edit-declaration" />
              <label className="form-check-label" htmlFor="edit-declaration">I confirm the above data is correct.</label>
            </div>
          </div>
          <div className="col-12">
            <Button type="submit" disabled={saving}>
              {saving ? 'Updating...' : 'Update Doctor'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

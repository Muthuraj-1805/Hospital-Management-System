import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';

export default function Dashboard() {
  const [schedule, setSchedule] = useState([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get('/hospital/schedule').then(({ data }) => {
      setSchedule(data.map(row => ({
        time: row.slot.replace('T', ' ').slice(0, 16),
        patient: row.name + ' (#' + row.patient + ')',
        note: row.reason,
      })));
    }).catch(() => setError(true));
  }, []);

  return (
    <div className="container-fluid py-4">
      <h1 className="h3 fw-bold mb-4">Doctor Dashboard</h1>
      {error && <div className="alert alert-warning">Schedule unavailable. Sign in again to refresh your session.</div>}
      <div className="row g-3">
        <div className="col-12 col-xl-8">
          <Card title="Booked appointments" subtitle="Appointments assigned to you.">
            <Table
              columns={[
                { key: 'time', label: 'Date and time' },
                { key: 'patient', label: 'Patient' },
                { key: 'note', label: 'Notes' },
              ]}
              data={schedule}
            />
          </Card>
        </div>
        <div className="col-12 col-xl-4">
          <Card title="Quick Actions" subtitle="Fast access to the key doctor flows.">
            <div className="d-grid gap-2">
              <a className="btn btn-outline-primary" href="/doctor/register">Register Doctor</a>
              <a className="btn btn-outline-primary" href="/doctor/list">View Doctors</a>
              <a className="btn btn-outline-primary" href="/doctor/profile">My Profile</a>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

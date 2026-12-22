import { useEffect, useState } from 'react';
import { FiEdit3, FiTrash2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { deleteDoctor, getDoctors } from '../../api/doctorApi';
import Card from '../../components/ui/Card';
import Loader from '../../components/common/Loader';
import Table from '../../components/ui/Table';

export default function DoctorList() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const { data } = await getDoctors();
      setDoctors(data.filter(row => row.role !== 'admin'));
    } catch {
      setMessage('Unable to load doctors at the moment.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleDelete = async (docid) => {
    if (!window.confirm('Delete this doctor?')) {
      return;
    }

    try {
      await deleteDoctor(docid);
      // TODO: replace the confirmation dialog with a toast service when the UI kit expands.
      await fetchDoctors();
    } catch (deleteError) {
      setMessage(deleteError?.response?.data || 'Unable to delete doctor.');
    }
  };

  if (loading) {
    return (
      <div className="container-fluid py-4">
        <Loader label="Loading doctors..." />
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <Card title="Doctor List" subtitle="Manage doctor records and actions from one place.">
        {message && <div className="alert alert-info">{message}</div>}
        <Table
          columns={[
            { key: 'docid', label: 'ID' },
            { key: 'docname', label: 'Name' },
            { key: 'email', label: 'Email' },
            { key: 'department', label: 'Department' },
            {
              key: 'actions',
              label: 'Actions',
              render: (row) => (
                <div className="d-flex gap-2 flex-wrap">
                  <Link className="btn btn-sm btn-outline-primary" to={`/doctor/profile?docid=${row.docid}`}>
                    View
                  </Link>
                  <Link className="btn btn-sm btn-outline-secondary" to={`/doctor/edit/${row.docid}`}>
                    <FiEdit3 className="me-1" />
                    Edit
                  </Link>
                  <button className="btn btn-sm btn-outline-danger" type="button" onClick={() => handleDelete(row.docid)}>
                    <FiTrash2 className="me-1" />
                    Delete
                  </button>
                </div>
              ),
            },
          ]}
          data={doctors}
          emptyMessage="No doctors found. Register one to begin."
        />
      </Card>
    </div>
  );
}

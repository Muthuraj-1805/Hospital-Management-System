import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { getDoctorById } from '../../api/doctorApi';
import Card from '../../components/ui/Card';
import Loader from '../../components/common/Loader';
import useAuth from '../../hooks/useAuth';

export default function DoctorProfile() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const auth = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const docid = searchParams.get('docid') || auth?.user?.docid || location.pathname.split('/').pop();

  useEffect(() => {
    const fetchDoctor = async () => {
      if (!docid) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await getDoctorById(docid);
        setDoctor(data);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [docid]);

  if (loading) {
    return (
      <div className="container-fluid py-4">
        <Loader label="Loading profile..." />
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <Card title="Doctor Profile" subtitle="Backend-provided profile snapshot.">
        {!doctor ? (
          <div className="text-muted">No doctor profile available. Use a valid doctor ID to load details.</div>
        ) : (
          <div className="row g-3">
            <div className="col-12 col-md-4 text-center">
              <img
                src={doctor.pic ? `data:image/jpeg;base64,${doctor.pic}` : 'https://via.placeholder.com/260x260?text=Doctor'}
                alt={doctor.docname}
                className="img-fluid rounded-4 shadow-sm"
              />
            </div>
            <div className="col-12 col-md-8">
              <div className="row g-3">
                {[
                  ['ID', doctor.docid],
                  ['Name', doctor.docname],
                  ['Email', doctor.email],
                  ['Department', doctor.department],
                  ['Specialization', doctor.specialization],
                  ['Role', doctor.role],
                  ['Available Days', doctor.availabledays],
                  ['Shift Type', doctor.shifttype],
                ].map(([label, value]) => (
                  <div className="col-12 col-sm-6" key={label}>
                    <div className="bg-light rounded-3 p-3">
                      <div className="small text-muted">{label}</div>
                      <div className="fw-semibold">{value || '-'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

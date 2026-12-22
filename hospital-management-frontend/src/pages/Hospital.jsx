import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';
import { sections, forms, labels } from './sections';
import { FiArrowUpRight, FiPlus, FiRefreshCw } from 'react-icons/fi';
import './hospital.css';

const money = (n) =>
  Number(n).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
const date = (x) =>
  String(x || '')
    .replace('T', ' ')
    .slice(0, 16);
const title = (key) => labels[key] || key[0].toUpperCase() + key.slice(1);
const patientName = (p) => p.name + ' · #' + p.id;
const byId = (rows, id) => rows.find((x) => x.id === id);
const histories = {
  invoices: 'Payments',
  beds: 'Admission history',
  pharmacy: 'Stock history',
};

function Entry({ action, row, data, close, save }) {
  const dialog = useRef(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  const [heading, ...fields] = forms[action];
  const choices = {
    patient: data.patients.map((p) => [
      p.id,
      patientName(p) + ' · ' + date(p.dob),
    ]),
    doctor: data.doctors.map((d) => [d.id, d.name + ' · ' + d.id.slice(-6)]),
    method: ['Cash', 'Card', 'UPI', 'Transfer'].map((x) => [x, x]),
  };
  const missing = fields.find((f) => choices[f]?.length === 0);
  const submit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    if (row) body.id = row.id;
    setBusy(true);
    try {
      await api.post('/hospital/' + action, body);
      save();
    } catch (err) {
      setBusy(false);
      setError(
        (typeof err.response?.data === 'string' && err.response.data) ||
          'Could not save. Check your session and try again.',
      );
    }
  };
  return (
    <dialog
      className="hm-dialog"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit}>
        <h2 className="h4">{heading}</h2>
        {row && <p className="text-secondary">{row.context}</p>}
        {missing && (
          <div className="alert alert-info">
            Register a {missing} first.{' '}
            <Link
              to={missing === 'doctor' ? '/doctor/register' : '/admin/patients'}
            >
              Go to registration
            </Link>
          </div>
        )}
        {fields.map((key) => {
          const props = {
            name: key,
            required: true,
            className: 'form-control mt-1',
          };
          const type =
            {
              dob: 'date',
              slot: 'datetime-local',
              amount: 'number',
              quantity: 'number',
              phone: 'tel',
            }[key] || 'text';
          return (
            <label className="d-block my-3 fw-medium" key={key}>
              {title(key)}
              {choices[key] ? (
                <select {...props} className="form-select mt-1" defaultValue="">
                  <option value="" disabled>
                    Choose {key}
                  </option>
                  {choices[key].map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              ) : ['notes', 'result'].includes(key) ? (
                <textarea {...props} rows="5" maxLength={8000} />
              ) : (
                <input
                  {...props}
                  type={type}
                  min={
                    key === 'amount' ? 0.01 : key === 'quantity' ? 1 : undefined
                  }
                  step={key === 'amount' ? 0.01 : undefined}
                  defaultValue={
                    key === 'amount' && row
                      ? (row.amount - row.paid).toFixed(2)
                      : undefined
                  }
                />
              )}
            </label>
          );
        })}
        {error && (
          <div role="alert" className="alert alert-danger">
            {error}
          </div>
        )}
        <div className="d-flex gap-2 justify-content-end mt-4">
          <button
            type="button"
            disabled={busy}
            onClick={close}
            className="btn btn-light"
          >
            Back
          </button>
          <button disabled={busy || !!missing} className="btn btn-primary">
            {busy ? 'Saving…' : heading}
          </button>
        </div>
      </form>
    </dialog>
  );
}

function Overview({ data: d }) {
  const booked = d.appointments
    .filter((a) => a.status === 'Booked')
    .sort((a, b) => a.slot.localeCompare(b.slot));
  const metrics = {
    patients: [d.patients.length, 'Registered'],
    appointments: [booked.length, 'Booked'],
    records: [d.records.length, 'Clinical entries'],
    invoices: [
      money(d.invoices.reduce((s, i) => s + i.amount - i.paid, 0)),
      'Outstanding',
    ],
    pharmacy: [d.pharmacy.filter((m) => !m.stock).length, 'Out of stock'],
    beds: [
      d.beds.length - d.stays.filter((s) => !s.discharged).length,
      'Available',
    ],
    labs: [d.labs.filter((l) => !l.result).length, 'Pending results'],
  };
  return (
    <>
      <div className="hm-grid">
        {Object.entries(metrics).map(([key, [value, hint]]) => {
          const [label, Icon] = sections[key];
          return (
            <Link className="hm-tile" key={key} to={'/admin/' + key}>
              <div className="d-flex gap-2 align-items-center">
                <Icon />
                {label}
                <FiArrowUpRight className="ms-auto" />
              </div>
              <strong>{value}</strong>
              <small>{hint}</small>
            </Link>
          );
        })}
        <Link className="hm-tile" to="/doctor/list">
          Doctors <FiArrowUpRight />
          <strong>{d.doctors.length}</strong>
          <small>Registered doctors</small>
        </Link>
      </div>
      <h2 className="h5 mt-5">Appointment queue</h2>
      <Table
        headers={['Date and time', 'Patient', 'Doctor', 'Reason']}
        rows={booked
          .slice(0, 8)
          .map((a) => [
            date(a.slot),
            patientName(byId(d.patients, a.patient)),
            a.clinician,
            a.reason,
          ])}
      />
    </>
  );
}

function Table({ headers, rows, query = '' }) {
  const visible = rows.filter((row) =>
    row
      .filter((v) => typeof v !== 'object')
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  return (
    <div className="table-responsive bg-white border rounded-4">
      <table className="table align-middle mb-0">
        <thead className="table-light">
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!visible.length && (
        <p className="text-center text-secondary p-4 m-0">
          {query ? 'No matching entries.' : 'No entries yet.'}
        </p>
      )}
    </div>
  );
}

function Registry({ section, data: d, open }) {
  const [query, setQuery] = useState('');
  const patient = (id) => (id ? patientName(byId(d.patients, id)) : '—');
  const bed = (b) => b.ward + ' · ' + b.bed;
  const actions = (row, context, ...keys) => (
    <div className="d-flex gap-1 flex-wrap">
      {keys.map((k) => (
        <button
          className="btn btn-sm btn-outline-primary"
          key={k}
          onClick={() => open({ action: k, row: { ...row, context } })}
        >
          {forms[k][0]}
        </button>
      ))}
    </div>
  );
  const tables = {
    patients: () => [
      ['ID', 'Name', 'Date of birth', 'Phone'],
      d.patients.map((p) => [p.id, p.name, date(p.dob), p.phone]),
    ],
    appointments: () => [
      ['Date and time', 'Patient', 'Doctor', 'Reason', 'Status', 'Actions'],
      d.appointments.map((a) => [
        date(a.slot),
        patient(a.patient),
        a.clinician,
        a.reason,
        a.status,
        a.status === 'Booked' &&
          actions(
            a,
            patient(a.patient) + ' · ' + date(a.slot),
            'complete',
            'cancel',
          ),
      ]),
    ],
    records: () => [
      ['Created', 'Patient', 'Diagnosis', 'Clinical notes', 'Author'],
      d.records.map((r) => [
        date(r.created),
        patient(r.patient),
        r.diagnosis,
        r.notes,
        r.author,
      ]),
    ],
    invoices: () => [
      ['Invoice', 'Patient', 'Service', 'Amount', 'Paid', 'Balance', 'Action'],
      d.invoices.map((i) => [
        i.id,
        patient(i.patient),
        i.service,
        money(i.amount),
        money(i.paid),
        money(i.amount - i.paid),
        i.amount > i.paid
          ? actions(
              i,
              'Invoice #' +
                i.id +
                ' · ' +
                patient(i.patient) +
                ' · ' +
                money(i.amount - i.paid) +
                ' due',
              'pay',
            )
          : 'Paid',
      ]),
      ['Received', 'Invoice', 'Patient', 'Method', 'Amount'],
      d.payments.map((p) => [
        date(p.created),
        p.invoice,
        patient(byId(d.invoices, p.invoice).patient),
        p.method,
        money(p.amount),
      ]),
    ],
    pharmacy: () => [
      ['Medicine', 'Units in stock', 'Actions'],
      d.pharmacy.map((m) => [
        m.medicine,
        m.stock,
        actions(
          m,
          m.medicine + ' · ' + m.stock + ' available',
          'receive',
          ...(m.stock ? ['dispense'] : []),
        ),
      ]),
      ['Date', 'Medicine', 'Patient', 'Units'],
      d.movements.map((m) => [
        date(m.created),
        byId(d.pharmacy, m.item).medicine,
        patient(m.patient),
        m.quantity > 0 ? '+' + m.quantity : m.quantity,
      ]),
    ],
    beds: () => [
      ['Ward', 'Bed', 'Status', 'Patient', 'Action'],
      d.beds.map((b) => {
        const stay = d.stays.find((s) => s.room === b.id && !s.discharged);
        return [
          b.ward,
          b.bed,
          stay ? 'Occupied' : 'Available',
          patient(stay?.patient),
          stay
            ? actions(stay, patient(stay.patient) + ' · ' + bed(b), 'discharge')
            : actions(b, bed(b), 'admit'),
        ];
      }),
      ['Ward and bed', 'Patient', 'Admitted', 'Discharged'],
      d.stays.map((s) => [
        bed(byId(d.beds, s.room)),
        patient(s.patient),
        date(s.admitted),
        date(s.discharged) || 'Current',
      ]),
    ],
    labs: () => [
      ['Ordered', 'Patient', 'Test', 'Result', 'Reported'],
      d.labs.map((l) => [
        date(l.created),
        patient(l.patient),
        l.test,
        l.result || actions(l, patient(l.patient) + ' · ' + l.test, 'report'),
        date(l.reported) || 'Pending',
      ]),
    ],
  };
  const [headers, rows, historyHeaders, historyRows] = tables[section]();
  return (
    <>
      <input
        aria-label="Search"
        className="form-control mb-3"
        placeholder="Search this page"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <Table {...{ headers, rows, query }} />
      {historyHeaders && (
        <>
          <h2 className="h5 mt-5">{histories[section]}</h2>
          <Table headers={historyHeaders} rows={historyRows} query={query} />
        </>
      )}
    </>
  );
}

export default function Hospital() {
  const { section } = useParams();
  const auth = useAuth();
  const [data, setData] = useState(null);
  const [entry, open] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const refresh = async () => {
    try {
      const res = await api.get('/hospital');
      setData(res.data);
      setError('');
    } catch (e) {
      if (e.response?.status === 403) auth.logout();
      else setError('Unable to load hospital data. Refresh to retry.');
    }
  };
  useEffect(() => {
    refresh();
    open(null);
    setMessage('');
  }, [section]);
  if (!Object.hasOwn(sections, section))
    return <Navigate to="/admin/dashboard" replace />;
  return (
    <section className="hm-page p-3 p-lg-4">
      <header className="d-flex flex-wrap align-items-center gap-2 mb-4">
        <h1 className="h3 fw-bold me-auto mb-0">{sections[section][0]}</h1>
        <button
          className="btn btn-light border"
          aria-label="Refresh"
          onClick={refresh}
        >
          <FiRefreshCw />
        </button>
        {forms[section] && data && (
          <button
            className="btn btn-primary"
            onClick={() => open({ action: section })}
          >
            <FiPlus /> {forms[section][0]}
          </button>
        )}
      </header>
      {message && (
        <div role="status" className="alert alert-success">
          {message}
        </div>
      )}
      {error && (
        <div role="alert" className="alert alert-danger">
          {error}
        </div>
      )}
      {data ? (
        section === 'dashboard' ? (
          <Overview data={data} />
        ) : (
          <Registry key={section} section={section} data={data} open={open} />
        )
      ) : (
        !error && 'Loading…'
      )}
      {entry && (
        <Entry
          {...entry}
          data={data}
          close={() => open(null)}
          save={() => {
            open(null);
            setMessage('Changes saved.');
            refresh();
          }}
        />
      )}
    </section>
  );
}

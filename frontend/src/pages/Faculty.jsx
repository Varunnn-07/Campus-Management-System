import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Faculty() {
  const { user } = useAuth();
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ email: '', first_name: '', last_name: '', employee_id: '', department: 'Computer Science and Engineering', designation: 'Professor', joining_date: '2026-01-01', password: '' });
  const [error, setError] = useState('');

  const fetchFaculty = async () => {
    try {
      const res = await api.get('/faculty');
      setFaculty(res.data.faculty);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault(); setError('');
    try {
      await api.post('/faculty', form);
      setShowModal(false);
      setForm({ email: '', first_name: '', last_name: '', employee_id: '', department: 'Computer Science and Engineering', designation: 'Professor', joining_date: '2026-01-01', password: '' });
      setLoading(true);
      fetchFaculty();
    }
    catch (err) { setError(err.response?.data?.error || 'Failed.'); }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div><h1 className="page-title">Faculty</h1><p className="page-subtitle">{faculty.length} faculty members</p></div>
        {user?.role === 'admin' && <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Faculty</button>}
      </div>

      {loading ? <div className="loading-container"><div className="spinner"></div></div> : (
        <div className="table-container">
          <table>
            <thead><tr><th>Employee ID</th><th>Name</th><th>Department</th><th>Designation</th><th>Status</th></tr></thead>
            <tbody>
              {faculty.map((f) => (
                <tr key={f.id}>
                  <td><code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{f.employee_id}</code></td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{f.user?.first_name} {f.user?.last_name}</td>
                  <td>{f.department}</td>
                  <td><span className="badge badge-info">{f.designation}</span></td>
                  <td><span className={`badge ${f.user?.is_active ? 'badge-success' : 'badge-danger'}`}>{f.user?.is_active ? 'Active' : 'Inactive'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header"><h2 className="modal-title">Add Faculty</h2><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-row">
                  <div className="form-group"><label className="form-label">First Name</label><input className="form-input" required value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Last Name</label><input className="form-input" required value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Employee ID</label><input className="form-input" required value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Department</label>
                    <select className="form-select" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                      {['Computer Science and Engineering','Mathematics','Physics','Electrical and Electronics Engineering'].map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Designation</label>
                    <select className="form-select" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })}>
                      {['Professor','Associate Professor','Assistant Professor','Lecturer'].map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" minLength="6" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Joining Date</label><input className="form-input" type="date" required value={form.joining_date} onChange={(e) => setForm({ ...form, joining_date: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Faculty</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

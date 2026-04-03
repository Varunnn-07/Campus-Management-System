import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Students() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ email: '', first_name: '', last_name: '', roll_number: '', department: 'Computer Science and Engineering', semester: 1, admission_date: '2026-07-01', password: '' });
  const [error, setError] = useState('');

  const fetchStudents = useCallback(async (targetPage = page) => {
    try {
      const res = await api.get(`/students?page=${targetPage}&pageSize=10`);
      setStudents(res.data.students);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchStudents(page);
  }, [page, fetchStudents]);

  const handleCreate = async (e) => {
    e.preventDefault(); setError('');
    try {
      await api.post('/students', form);
      setShowModal(false);
      setForm({ email: '', first_name: '', last_name: '', roll_number: '', department: 'Computer Science and Engineering', semester: 1, admission_date: '2026-07-01', password: '' });
      setLoading(true);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create student.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this student?')) return;
    try {
      await api.delete(`/students/${id}`);
      setLoading(true);
      fetchStudents();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to deactivate.');
    }
  };

  const goToPage = (targetPage) => {
    setLoading(true);
    setPage(targetPage);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">{pagination.total || 0} students registered</p>
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Student</button>
        )}
      </div>

      {loading ? (
        <div className="loading-container"><div className="spinner"></div></div>
      ) : students.length === 0 ? (
        <div className="empty-state"><p className="empty-text">No students found.</p></div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Roll No</th><th>Name</th><th>Department</th><th>Semester</th><th>Status</th>{user?.role === 'admin' && <th>Actions</th>}</tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td><code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{s.roll_number}</code></td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.user?.first_name} {s.user?.last_name}</td>
                    <td>{s.department}</td>
                    <td><span className="badge badge-info">Sem {s.semester}</span></td>
                    <td><span className={`badge ${s.user?.is_active ? 'badge-success' : 'badge-danger'}`}>{s.user?.is_active ? 'Active' : 'Inactive'}</span></td>
                    {user?.role === 'admin' && (
                      <td><button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Deactivate</button></td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={page <= 1} onClick={() => goToPage(page - 1)}>← Prev</button>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Page {page} of {pagination.totalPages}</span>
              <button className="page-btn" disabled={page >= pagination.totalPages} onClick={() => goToPage(page + 1)}>Next →</button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Add New Student</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-row">
                  <div className="form-group"><label className="form-label">First Name</label><input className="form-input" required value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Last Name</label><input className="form-input" required value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Roll Number</label><input className="form-input" required value={form.roll_number} onChange={(e) => setForm({ ...form, roll_number: e.target.value })} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Department</label>
                    <select className="form-select" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                      {['Computer Science and Engineering','Mathematics','Physics','Electrical and Electronics Engineering','Mechanical Engineering','Civil Engineering','Chemistry','English and Humanities','Business Management'].map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label className="form-label">Semester</label><input className="form-input" type="number" min="1" max="8" required value={form.semester} onChange={(e) => setForm({ ...form, semester: parseInt(e.target.value) })} /></div>
                </div>
                <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" minLength="6" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Admission Date</label><input className="form-input" type="date" required value={form.admission_date} onChange={(e) => setForm({ ...form, admission_date: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Student</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

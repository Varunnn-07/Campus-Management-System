import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Courses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', department: 'Computer Science and Engineering', semester: 1, credits: 3, description: '' });
  const [error, setError] = useState('');

  const fetchCourses = async () => {
    try {
      const res = await api.get('/courses?pageSize=50');
      setCourses(res.data.courses);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault(); setError('');
    try { await api.post('/courses', form); setShowModal(false); fetchCourses(); }
    catch (err) { setError(err.response?.data?.error || 'Failed.'); }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div><h1 className="page-title">Courses</h1><p className="page-subtitle">{courses.length} courses available</p></div>
        {user?.role === 'admin' && <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Course</button>}
      </div>

      {loading ? <div className="loading-container"><div className="spinner"></div></div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
          {courses.map((c) => (
            <div className="card" key={c.id} style={{ cursor: 'default' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontSize: '0.85rem', fontWeight: 600 }}>{c.code}</code>
                <span className="badge badge-info">{c.credits} credits</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>{c.name}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>{c.department} | Semester {c.semester}</p>
              {c.description && <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>{c.description}</p>}
              {c.assignments?.length > 0 && (
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Faculty: {c.assignments.map((a) => `${a.faculty?.user?.first_name} ${a.faculty?.user?.last_name}`).join(', ')}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header"><h2 className="modal-title">Add Course</h2><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Course Code</label><input className="form-input" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="CS401" /></div>
                  <div className="form-group"><label className="form-label">Credits</label><input className="form-input" type="number" min="1" max="6" required value={form.credits} onChange={(e) => setForm({ ...form, credits: parseInt(e.target.value) })} /></div>
                </div>
                <div className="form-group"><label className="form-label">Course Name</label><input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Department</label>
                    <select className="form-select" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                      {['Computer Science and Engineering','Mathematics','Physics','Electrical and Electronics Engineering'].map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label className="form-label">Semester</label><input className="form-input" type="number" min="1" max="8" required value={form.semester} onChange={(e) => setForm({ ...form, semester: parseInt(e.target.value) })} /></div>
                </div>
                <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Course</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

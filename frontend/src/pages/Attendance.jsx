import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Attendance() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [studentAttendance, setStudentAttendance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/courses?pageSize=50').then((res) => setCourses(res.data.courses));

    if (user?.role === 'student') {
      api.get('/auth/me').then((res) => {
        if (res.data.profile?.id) {
          api.get(`/attendance/student/${res.data.profile.id}`).then((r) => setStudentAttendance(r.data.attendance));
        }
      });
    }
  }, [user?.role]);

  const loadStudents = useCallback(async (courseId) => {
    if (!courseId) return;
    setLoading(true);
    try {
      const res = await api.get(`/courses/${courseId}/students`);
      setStudents(res.data.students);
      // Load existing attendance for this date
      const attRes = await api.get(`/attendance/course/${courseId}?date=${date}`);
      const marks = {};
      attRes.data.attendance?.forEach((enr) => {
        enr.attendanceRecords?.forEach((rec) => {
          marks[enr.student?.id || enr.student_id] = rec.status;
        });
      });
      setAttendance(marks);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [date]);

  useEffect(() => { if (selectedCourse) loadStudents(selectedCourse); }, [selectedCourse, loadStudents]);

  const markAttendance = (studentId, status) => {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  };

  const submitAttendance = async () => {
    const records = Object.entries(attendance).map(([student_id, status]) => ({ student_id: parseInt(student_id), status }));
    if (records.length === 0) return;
    try {
      const res = await api.post('/attendance/mark', { course_id: parseInt(selectedCourse), date, records });
      setMessage(`Success: ${res.data.message}`);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(`Error: ${err.response?.data?.error || 'Failed to save attendance.'}`);
    }
  };

  // Student view
  if (user?.role === 'student') {
    return (
      <div className="fade-in">
        <div className="page-header"><div><h1 className="page-title">My Attendance</h1></div></div>
        {!studentAttendance ? <div className="loading-container"><div className="spinner"></div></div> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {studentAttendance.map((item, i) => (
              <div className="card" key={i}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '4px' }}>{item.course?.name}</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>{item.course?.code}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span className="badge badge-success">Present: {item.present}</span>
                  <span className="badge badge-warning">Late: {item.late}</span>
                  <span className="badge badge-danger">Absent: {item.absent}</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${item.percentage}%`, background: item.percentage >= 75 ? 'var(--success)' : item.percentage >= 50 ? 'var(--warning)' : 'var(--danger)' }}></div></div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px', textAlign: 'right' }}>{item.percentage}% attendance</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Faculty / Admin view
  return (
    <div className="fade-in">
      <div className="page-header"><div><h1 className="page-title">Attendance</h1><p className="page-subtitle">Mark and view attendance</p></div></div>

      <div className="filters">
        <select className="filter-input" value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} style={{ minWidth: '200px' }}>
          <option value="">Select Course</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
        </select>
        <input type="date" className="filter-input" value={date} onChange={(e) => setDate(e.target.value)} />
        {(user?.role === 'faculty' || user?.role === 'admin') && students.length > 0 && (
          <button className="btn btn-primary" onClick={submitAttendance}>Save Attendance</button>
        )}
      </div>

      {message && <div className={`alert ${message.startsWith('Success') ? 'alert-success' : 'alert-error'}`}>{message}</div>}

      {loading ? <div className="loading-container"><div className="spinner"></div></div> : !selectedCourse ? (
        <div className="empty-state"><p className="empty-text">Select a course to manage attendance.</p></div>
      ) : students.length === 0 ? (
        <div className="empty-state"><p className="empty-text">No students are enrolled in this course.</p></div>
      ) : (
        <div className="attendance-grid">
          {students.map((s) => (
            <div className="attendance-item" key={s.id}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.user?.first_name} {s.user?.last_name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.roll_number}</div>
              </div>
              <div className="attendance-actions">
                {['present', 'late', 'absent'].map((status) => (
                  <button key={status} className={`att-btn ${status} ${attendance[s.id] === status ? 'active' : ''}`}
                    onClick={() => markAttendance(s.id, status)}>
                    {status[0].toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

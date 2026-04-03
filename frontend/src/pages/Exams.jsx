import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Exams() {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [studentResults, setStudentResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showResults, setShowResults] = useState(null);
  const [results, setResults] = useState([]);
  const [resultDrafts, setResultDrafts] = useState([]);
  const [savingResults, setSavingResults] = useState(false);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ course_id: '', name: '', type: 'quiz', date: '', total_marks: 20 });
  const [error, setError] = useState('');
  const [resultMessage, setResultMessage] = useState('');

  useEffect(() => {
    api.get('/exams?pageSize=50').then((res) => setExams(res.data.exams)).finally(() => setLoading(false));
    api.get('/courses?pageSize=50').then((res) => setCourses(res.data.courses));

    if (user?.role === 'student') {
      api.get('/auth/me').then((res) => {
        if (res.data.profile?.id) {
          api.get(`/exams/student/${res.data.profile.id}`).then((r) => setStudentResults(r.data.results));
        }
      });
    }
  }, [user?.role]);

  const handleCreateExam = async (e) => {
    e.preventDefault(); setError('');
    try { await api.post('/exams', form); setShowCreate(false); api.get('/exams?pageSize=50').then((r) => setExams(r.data.exams)); }
    catch (err) { setError(err.response?.data?.error || 'Failed.'); }
  };

  const viewResults = async (exam) => {
    const res = await api.get(`/exams/${exam.id}/results`);
    setResults(res.data.results);
    const studentsRes = await api.get(`/courses/${exam.course_id}/students`);
    const existingByStudent = new Map(res.data.results.map((r) => [r.student?.id, r]));
    const drafts = studentsRes.data.students.map((s) => ({
      student_id: s.id,
      name: `${s.user?.first_name || ''} ${s.user?.last_name || ''}`.trim(),
      marks_obtained: existingByStudent.get(s.id)?.marks_obtained ?? '',
      remarks: existingByStudent.get(s.id)?.remarks ?? '',
    }));
    setResultDrafts(drafts);
    setResultMessage('');
    setShowResults(exam);
  };

  const updateDraft = (studentId, key, value) => {
    setResultDrafts((prev) => prev.map((row) => (row.student_id === studentId ? { ...row, [key]: value } : row)));
  };

  const saveResults = async () => {
    const validRows = resultDrafts.filter((r) => r.marks_obtained !== '' && Number(r.marks_obtained) >= 0);
    if (validRows.length === 0) {
      setResultMessage('Enter marks for at least one student.');
      return;
    }

    const maxMarks = Number(showResults.total_marks);
    const hasInvalid = validRows.some((r) => Number(r.marks_obtained) > maxMarks);
    if (hasInvalid) {
      setResultMessage(`Marks cannot exceed ${maxMarks}.`);
      return;
    }

    setSavingResults(true);
    setResultMessage('');
    try {
      await api.post(`/exams/${showResults.id}/results`, {
        results: validRows.map((r) => ({
          student_id: r.student_id,
          marks_obtained: Number(r.marks_obtained),
          remarks: r.remarks || '',
        })),
      });
      await viewResults(showResults);
      setResultMessage('Results saved successfully.');
    } catch (err) {
      setResultMessage(err.response?.data?.error || 'Failed to save results.');
    } finally {
      setSavingResults(false);
    }
  };

  // Student view
  if (user?.role === 'student') {
    return (
      <div className="fade-in">
        <div className="page-header"><div><h1 className="page-title">My Results</h1></div></div>
        {!studentResults ? <div className="loading-container"><div className="spinner"></div></div> : studentResults.length === 0 ? (
          <div className="empty-state"><p className="empty-text">No results available yet.</p></div>
        ) : (
          <div className="table-container">
            <table>
              <thead><tr><th>Exam</th><th>Course</th><th>Type</th><th>Marks</th><th>Grade</th></tr></thead>
              <tbody>
                {studentResults.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{r.exam?.name}</td>
                    <td>{r.exam?.course?.code} - {r.exam?.course?.name}</td>
                    <td><span className="badge badge-info">{r.exam?.type}</span></td>
                    <td>{r.marks_obtained} / {r.exam?.total_marks}</td>
                    <td><span className={`badge ${r.grade === 'F' ? 'badge-danger' : r.grade?.startsWith('A') ? 'badge-success' : 'badge-warning'}`}>{r.grade}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div><h1 className="page-title">Exams & Results</h1><p className="page-subtitle">{exams.length} exams</p></div>
        {(user?.role === 'admin' || user?.role === 'faculty') && (
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ Create Exam</button>
        )}
      </div>

      {loading ? <div className="loading-container"><div className="spinner"></div></div> : (
        <div className="table-container">
          <table>
            <thead><tr><th>Exam</th><th>Course</th><th>Type</th><th>Date</th><th>Total Marks</th><th>Actions</th></tr></thead>
            <tbody>
              {exams.map((e) => (
                <tr key={e.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{e.name}</td>
                  <td>{e.course?.code} - {e.course?.name}</td>
                  <td><span className="badge badge-info">{e.type}</span></td>
                  <td>{e.date}</td>
                  <td>{e.total_marks}</td>
                  <td><button className="btn btn-secondary btn-sm" onClick={() => viewResults(e)}>Results</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}>
          <div className="modal">
            <div className="modal-header"><h2 className="modal-title">Create Exam</h2><button className="modal-close" onClick={() => setShowCreate(false)}>✕</button></div>
            <form onSubmit={handleCreateExam}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group"><label className="form-label">Course</label>
                  <select className="form-select" required value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })}>
                    <option value="">Select...</option>
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
                  </select>
                </div>
                <div className="form-group"><label className="form-label">Exam Name</label><input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Midterm Exam" /></div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Type</label>
                    <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                      <option value="quiz">Quiz</option><option value="midterm">Midterm</option><option value="final">Final</option><option value="assignment">Assignment</option>
                    </select>
                  </div>
                  <div className="form-group"><label className="form-label">Total Marks</label><input className="form-input" type="number" required value={form.total_marks} onChange={(e) => setForm({ ...form, total_marks: parseInt(e.target.value) })} /></div>
                </div>
                <div className="form-group"><label className="form-label">Date</label><input className="form-input" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showResults && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowResults(null)}>
          <div className="modal" style={{ maxWidth: '900px' }}>
            <div className="modal-header"><h2 className="modal-title">{showResults.name} - Results</h2><button className="modal-close" onClick={() => setShowResults(null)}>✕</button></div>
            <div className="modal-body">
              {results.length === 0 ? <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>No results submitted yet.</p> : null}

              {resultMessage ? <div className={`alert ${resultMessage.includes('success') ? 'alert-success' : 'alert-error'}`}>{resultMessage}</div> : null}

              <div className="table-container">
                <table>
                  <thead><tr><th>Student</th><th>Marks / {showResults.total_marks}</th><th>Remarks</th><th>Current Grade</th></tr></thead>
                  <tbody>
                    {resultDrafts.map((r) => {
                      const current = results.find((it) => it.student?.id === r.student_id);
                      return (
                        <tr key={r.student_id}>
                          <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{r.name}</td>
                          <td style={{ minWidth: '140px' }}>
                            <input className="form-input" type="number" min="0" max={showResults.total_marks}
                              value={r.marks_obtained}
                              onChange={(e) => updateDraft(r.student_id, 'marks_obtained', e.target.value)}
                            />
                          </td>
                          <td>
                            <input className="form-input" value={r.remarks}
                              onChange={(e) => updateDraft(r.student_id, 'remarks', e.target.value)}
                              placeholder="Optional"
                            />
                          </td>
                          <td>
                            {current?.grade ? <span className={`badge ${current.grade === 'F' ? 'badge-danger' : current.grade?.startsWith('A') ? 'badge-success' : 'badge-warning'}`}>{current.grade}</span> : <span className="badge badge-neutral">NA</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {(user?.role === 'admin' || user?.role === 'faculty') ? (
                <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button className="btn btn-primary" onClick={saveResults} disabled={savingResults}>
                    {savingResults ? 'Saving...' : 'Save Results'}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState(null);
  const [loading, setLoading] = useState(true);
  const formatINR = (value) => `INR ${Number(value || 0).toLocaleString('en-IN')}`;

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/recent'),
    ]).then(([statsRes, recentRes]) => {
      setStats(statsRes.data.stats);
      setRecent(recentRes.data.recent);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-container"><div className="spinner"></div><p className="loading-text">Loading dashboard...</p></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.first_name}!</h1>
          <p className="page-subtitle">{user?.role === 'admin' ? 'System overview' : user?.role === 'faculty' ? 'Your teaching overview' : 'Your academic overview'}</p>
        </div>
        <span className="badge badge-info">{user?.role?.toUpperCase()}</span>
      </div>

      {/* ─── Admin Stats ─── */}
      {user?.role === 'admin' && stats && (
        <div className="stats-grid">
          <StatCard value={stats.totalStudents} label="Total Students" />
          <StatCard value={stats.totalFaculty} label="Total Faculty" />
          <StatCard value={stats.totalCourses} label="Active Courses" />
          <StatCard value={stats.activeEnrollments} label="Active Enrollments" />
          <StatCard value={stats.totalExams} label="Total Exams" />
          <StatCard value={formatINR(stats.feeSummary?.outstanding)} label="Outstanding Fees" />
        </div>
      )}

      {/* ─── Faculty Stats ─── */}
      {user?.role === 'faculty' && stats && (
        <div className="stats-grid">
          <StatCard value={stats.assignedCourses} label="Assigned Courses" />
          <StatCard value={stats.totalStudents} label="Total Students" />
          <StatCard value={stats.totalExams} label="Your Exams" />
        </div>
      )}

      {/* ─── Student Stats ─── */}
      {user?.role === 'student' && stats && (
        <div className="stats-grid">
          <StatCard value={stats.enrolledCourses} label="Enrolled Courses" />
          <StatCard value={`${stats.attendancePercentage}%`} label="Attendance" />
          <StatCard value={stats.totalResults} label="Results Available" />
          <StatCard value={formatINR(stats.feeBalance)} label="Fee Balance" />
        </div>
      )}

      {/* ─── Recent Activity ─── */}
      {recent && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
          {recent.upcomingExams?.length > 0 && (
            <div className="card">
              <div className="card-header"><h3 className="card-title">Upcoming Exams</h3></div>
              {recent.upcomingExams.map((exam) => (
                <div key={exam.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{exam.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{exam.course?.code} - {exam.course?.name}</div>
                  </div>
                  <span className="badge badge-warning">{exam.date}</span>
                </div>
              ))}
            </div>
          )}

          {recent.recentPayments?.length > 0 && user?.role === 'admin' && (
            <div className="card">
              <div className="card-header"><h3 className="card-title">Recent Payments</h3></div>
              {recent.recentPayments.map((p) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.fee?.student?.user?.first_name} {p.fee?.student?.user?.last_name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{p.receipt_number}</div>
                  </div>
                  <span className="badge badge-success">{formatINR(p.amount)}</span>
                </div>
              ))}
            </div>
          )}

          {recent.latestStudents?.length > 0 && user?.role === 'admin' && (
            <div className="card">
              <div className="card-header"><h3 className="card-title">Recent Students</h3></div>
              {recent.latestStudents.map((s) => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.user?.first_name} {s.user?.last_name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.roll_number} - {s.department}</div>
                  </div>
                  <span className="badge badge-info">Sem {s.semester}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ value, label }) {
  return (
    <div className="stat-card">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

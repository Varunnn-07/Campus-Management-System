import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Fees() {
  const { user } = useAuth();
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPay, setShowPay] = useState(null);
  const [payForm, setPayForm] = useState({ amount: '', payment_method: 'online' });
  const [message, setMessage] = useState('');
  const formatINR = (value) => `INR ${Number(value || 0).toLocaleString('en-IN')}`;

  useEffect(() => {
    let mounted = true;

    const loadFees = async () => {
      try {
        if (user?.role === 'admin') {
          const res = await api.get('/fees?pageSize=50');
          if (mounted) setFees(res.data.fees);
          return;
        }

        if (user?.role === 'student') {
          const me = await api.get('/auth/me');
          if (me.data.profile?.id) {
            const feesRes = await api.get(`/fees/student/${me.data.profile.id}`);
            if (mounted) {
              setFees(feesRes.data.fees);
              setSummary(feesRes.data.summary);
            }
            return;
          }
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadFees();
    return () => { mounted = false; };
  }, [user?.role]);

  const handlePay = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/fees/${showPay.id}/pay`, payForm);
      setMessage(`Success: ${res.data.message}. Receipt: ${res.data.payment.receipt_number}`);
      setShowPay(null);
      // Refresh
      if (user?.role === 'admin') {
        api.get('/fees?pageSize=50').then((r) => setFees(r.data.fees));
      }
    } catch (err) {
      setMessage(`Error: ${err.response?.data?.error || 'Payment failed.'}`);
    }
  };

  const statusBadge = (s) => {
    const map = { paid: 'badge-success', partial: 'badge-warning', pending: 'badge-info', overdue: 'badge-danger' };
    return <span className={`badge ${map[s] || 'badge-neutral'}`}>{s}</span>;
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div><h1 className="page-title">Fees {user?.role === 'student' ? '& Payments' : 'Management'}</h1></div>
      </div>

      {message && <div className={`alert ${message.startsWith('Success') ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: '20px' }}>{message}</div>}

      {/* Student summary */}
      {user?.role === 'student' && summary && (
        <div className="stats-grid" style={{ marginBottom: '24px' }}>
          <div className="stat-card"><div className="stat-value">{formatINR(summary.totalDue)}</div><div className="stat-label">Total Due</div></div>
          <div className="stat-card"><div className="stat-value">{formatINR(summary.totalPaid)}</div><div className="stat-label">Total Paid</div></div>
          <div className="stat-card"><div className="stat-value">{formatINR(summary.balance)}</div><div className="stat-label">Balance</div></div>
        </div>
      )}

      {loading ? <div className="loading-container"><div className="spinner"></div></div> : fees.length === 0 ? (
        <div className="empty-state"><p className="empty-text">No fee records found.</p></div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                {user?.role === 'admin' && <th>Student</th>}
                <th>Description</th><th>Semester</th><th>Amount</th><th>Due Date</th><th>Status</th>
                {user?.role === 'admin' && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {fees.map((f) => {
                const paid = f.payments?.reduce((s, p) => s + p.amount, 0) || 0;
                return (
                  <tr key={f.id}>
                    {user?.role === 'admin' && <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{f.student?.user?.first_name} {f.student?.user?.last_name}</td>}
                    <td>{f.description}</td>
                    <td><span className="badge badge-info">Sem {f.semester}</span></td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatINR(f.total_amount)}</div>
                      {paid > 0 && <div style={{ fontSize: '0.75rem', color: 'var(--success)' }}>Paid: {formatINR(paid)}</div>}
                    </td>
                    <td>{f.due_date}</td>
                    <td>{statusBadge(f.status)}</td>
                    {user?.role === 'admin' && (
                      <td>{f.status !== 'paid' && <button className="btn btn-success btn-sm" onClick={() => { setShowPay(f); setPayForm({ amount: f.total_amount - paid, payment_method: 'online' }); }}>Pay</button>}</td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showPay && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowPay(null)}>
          <div className="modal">
            <div className="modal-header"><h2 className="modal-title">Record Payment</h2><button className="modal-close" onClick={() => setShowPay(null)}>✕</button></div>
            <form onSubmit={handlePay}>
              <div className="modal-body">
                <div className="form-group"><label className="form-label">Amount (INR)</label><input className="form-input" type="number" min="1" required value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: parseFloat(e.target.value) })} /></div>
                <div className="form-group"><label className="form-label">Payment Method</label>
                  <select className="form-select" value={payForm.payment_method} onChange={(e) => setPayForm({ ...payForm, payment_method: e.target.value })}>
                    <option value="online">Online</option><option value="cash">Cash</option><option value="card">Card</option><option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPay(null)}>Cancel</button>
                <button type="submit" className="btn btn-success">Record Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

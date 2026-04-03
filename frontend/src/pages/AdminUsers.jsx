import { useEffect, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

// MUI Icons
import PeopleIcon from '@mui/icons-material/People';
import DeleteIcon from '@mui/icons-material/Delete';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export default function AdminUsers() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  if (user?.role !== 'admin') {
    return <div className="page-content"><h2>Access Denied</h2><p>You do not have permission to view this page.</p></div>;
  }

  const loadUsers = () => {
    setLoading(true);
    api.get('/admin/users')
      .then(res => setUsers(res.data))
      .catch(err => toast.error('Failed to fetch users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadUsers(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted successfully');
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch (err) {
      toast.error('Failed to delete user');
    }
  };

  const toggleRole = async (id, currentRole) => {
    const newRole = currentRole === 'admin' ? 'donor' : 'admin';
    try {
      await api.patch(`/admin/users/${id}`, { role: newRole });
      toast.success(`User role updated to ${newRole}`);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, role: newRole } : u));
    } catch (err) {
      toast.error('Failed to update role');
    }
  };

  return (
    <div className="page-content">
      <div className="flex items-center justify-between mb-6" style={{ marginBottom: 24 }}>
        <div>
          <h1 className="page-title">
            <AdminPanelSettingsIcon style={{ fontSize: 32, verticalAlign: 'middle', marginRight: 8, color: 'var(--red-600)' }} />
            User Management
          </h1>
          <p className="page-subtitle">View and handle all registered users in the system</p>
        </div>
      </div>

      {loading ? <div className="spinner" /> : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 800 }}>
              <thead>
                <tr style={{ background: 'var(--bg-page)', borderBottom: '1px solid var(--border)', fontSize: 13, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Name</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Contact Info</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Location</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Role</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s', ':hover': { backgroundColor: '#f8fafc' } }}>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="avatar" style={{ width: 36, height: 36, fontSize: 14 }}>{u.name?.charAt(0).toUpperCase()}</div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{u.name}</div>
                          <div style={{ display: 'flex', gap: 6, fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                            {u.bloodType && <span className="blood-badge" style={{ padding: '2px 6px', fontSize: 10 }}>{u.bloodType}</span>}
                            <span>Total Donations: {u.totalDonations || 0}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 20px', fontSize: 13, color: 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}><EmailIcon style={{ fontSize: 14 }}/> {u.email}</div>
                      {u.phone && <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><PhoneIcon style={{ fontSize: 14 }}/> {u.phone}</div>}
                    </td>
                    <td style={{ padding: '16px 20px', fontSize: 13, color: 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><LocationOnIcon style={{ fontSize: 14 }}/> {u.address || 'N/A'}</div>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className={`status-badge status-${u.role === 'admin' ? 'fulfilled' : 'pending'}`} style={{ textTransform: 'capitalize' }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                        {u._id !== user._id && (
                          <>
                            <button className="btn btn-ghost btn-sm" onClick={() => toggleRole(u._id, u.role)} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <PeopleIcon style={{ fontSize: 16 }} /> Toggle Role
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(u._id)} style={{ color: 'var(--red-600)', display: 'flex', alignItems: 'center', gap: 4 }}>
                              <DeleteIcon style={{ fontSize: 16 }} /> Delete
                            </button>
                          </>
                        )}
                        {u._id === user._id && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Current User</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>No users found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const Admin = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab]             = useState('users'); // 'users' | 'tasks' | 'stats'
  const [users, setUsers]         = useState([]);
  const [tasks, setTasks]         = useState([]);
  const [stats, setStats]         = useState(null);
  const [loading, setLoading]     = useState(false);
  const [usersPage, setUsersPage] = useState(1);
  const [tasksPage, setTasksPage] = useState(1);
  const [usersPag, setUsersPag]   = useState({});
  const [tasksPag, setTasksPag]   = useState({});

  // ── Load stats on mount ────────────────────────────────────────────────────
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/admin/stats');
        setStats(data.data);
      } catch {
        toast.error('Failed to load stats.');
      }
    };
    fetchStats();
  }, []);

  // ── Load users ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (tab !== 'users') return;
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/admin/users', { params: { page: usersPage, limit: 10 } });
        setUsers(data.data);
        setUsersPag(data.pagination);
      } catch { toast.error('Failed to load users.'); }
      finally { setLoading(false); }
    };
    fetchUsers();
  }, [tab, usersPage]);

  // ── Load all tasks ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (tab !== 'tasks') return;
    const fetchTasks = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/tasks', { params: { page: tasksPage, limit: 10 } });
        setTasks(data.data);
        setTasksPag(data.pagination);
      } catch { toast.error('Failed to load tasks.'); }
      finally { setLoading(false); }
    };
    fetchTasks();
  }, [tab, tasksPage]);

  // ── Change user role ───────────────────────────────────────────────────────
  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      toast.success('Role updated!');
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role.');
    }
  };

  // ── Delete user ────────────────────────────────────────────────────────────
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Soft-delete this user?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User removed.');
      setUsers((prev) => prev.filter((u) => u._id !== userId));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user.');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <span className="nav-logo admin-logo">⚙</span>
          <span>Admin Panel</span>
        </div>
        <div className="nav-actions">
          <span className="nav-user">🔐 {user?.name}</span>
          <Link to="/dashboard" className="btn btn-ghost btn-sm">My Tasks</Link>
          <button id="admin-logout-btn" onClick={handleLogout} className="btn btn-outline btn-sm">Logout</button>
        </div>
      </nav>

      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="page-subtitle">Manage users, view all tasks, and monitor platform health</p>
          </div>
        </div>

        {/* Stats row */}
        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-num">{stats.totalUsers}</div>
              <div className="stat-label">Total Users</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">{stats.totalTasks}</div>
              <div className="stat-label">Total Tasks</div>
            </div>
            {stats.tasksByStatus?.map((s) => (
              <div className="stat-card" key={s._id}>
                <div className="stat-num">{s.count}</div>
                <div className="stat-label">{s._id}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="tab-bar">
          {['users', 'tasks'].map((t) => (
            <button
              key={t}
              id={`tab-${t}`}
              className={`tab-btn ${tab === t ? 'tab-active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : tab === 'users' ? (
          /* ── Users Table ── */
          <div className="table-wrapper">
            <table className="data-table" id="users-table">
              <thead>
                <tr>
                  <th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        id={`role-select-${u._id}`}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="role-select"
                        disabled={u._id === user?._id}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        id={`delete-user-${u._id}`}
                        onClick={() => handleDeleteUser(u._id)}
                        className="btn btn-danger btn-sm"
                        disabled={u._id === user?._id}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {usersPag.totalPages > 1 && (
              <div className="pagination">
                <button id="users-prev-btn" className="btn btn-ghost btn-sm" disabled={usersPage === 1} onClick={() => setUsersPage((p) => p - 1)}>← Prev</button>
                <span className="page-info">Page {usersPage} of {usersPag.totalPages}</span>
                <button id="users-next-btn" className="btn btn-ghost btn-sm" disabled={usersPage === usersPag.totalPages} onClick={() => setUsersPage((p) => p + 1)}>Next →</button>
              </div>
            )}
          </div>
        ) : (
          /* ── Tasks Table ── */
          <div className="table-wrapper">
            <table className="data-table" id="all-tasks-table">
              <thead>
                <tr>
                  <th>Title</th><th>Owner</th><th>Status</th><th>Priority</th><th>Created</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t._id}>
                    <td>{t.title}</td>
                    <td>{t.owner?.name || '—'}</td>
                    <td><span className={`badge badge-${t.status}`}>{t.status}</span></td>
                    <td><span className={`badge badge-${t.priority}`}>{t.priority}</span></td>
                    <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {tasksPag.totalPages > 1 && (
              <div className="pagination">
                <button id="tasks-prev-btn" className="btn btn-ghost btn-sm" disabled={tasksPage === 1} onClick={() => setTasksPage((p) => p - 1)}>← Prev</button>
                <span className="page-info">Page {tasksPage} of {tasksPag.totalPages}</span>
                <button id="tasks-next-btn" className="btn btn-ghost btn-sm" disabled={tasksPage === tasksPag.totalPages} onClick={() => setTasksPage((p) => p + 1)}>Next →</button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;

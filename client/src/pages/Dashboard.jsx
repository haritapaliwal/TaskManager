import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const STATUS_OPTIONS  = ['todo', 'in-progress', 'done'];
const PRIORITY_OPTIONS = ['low', 'medium', 'high'];

const EMPTY_FORM = { title: '', description: '', status: 'todo', priority: 'medium' };

const Dashboard = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks]         = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage]           = useState(1);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [loadingTasks, setLoadingTasks] = useState(false);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null); // null = create mode
  const [form, setForm]           = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // ── Fetch tasks ────────────────────────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    setLoadingTasks(true);
    try {
      const params = { page, limit: 10 };
      if (filterStatus)   params.status   = filterStatus;
      if (filterPriority) params.priority  = filterPriority;

      const { data } = await api.get('/tasks', { params });
      setTasks(data.data);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load tasks.');
    } finally {
      setLoadingTasks(false);
    }
  }, [page, filterStatus, filterPriority]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // ── Open modal ─────────────────────────────────────────────────────────────
  const openCreate = () => {
    setEditingTask(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      title:       task.title,
      description: task.description || '',
      status:      task.status,
      priority:    task.priority,
    });
    setFormError('');
    setShowModal(true);
  };

  // ── Save task (create or update) ───────────────────────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, form);
        toast.success('Task updated! ✅');
      } else {
        await api.post('/tasks', form);
        toast.success('Task created! 🚀');
      }
      setShowModal(false);
      fetchTasks();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save task.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Delete task ────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task? This cannot be undone.')) return;
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Task deleted.');
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete task.');
    }
  };

  // ── Logout ─────────────────────────────────────────────────────────────────
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // ── Priority badge colour ──────────────────────────────────────────────────
  const priorityClass = (p) => ({
    low: 'badge-low', medium: 'badge-medium', high: 'badge-high',
  }[p] || '');

  const statusClass = (s) => ({
    'todo': 'badge-todo', 'in-progress': 'badge-progress', 'done': 'badge-done',
  }[s] || '');

  return (
    <div className="app-layout">
      {/* ── Navbar ── */}
      <nav className="navbar">
        <div className="nav-brand">
          <span className="nav-logo">TM</span>
          <span>Task Manager</span>
        </div>
        <div className="nav-actions">
          <span className="nav-user">👤 {user?.name}</span>
          {isAdmin && (
            <Link to="/admin" className="btn btn-ghost btn-sm">Admin Panel</Link>
          )}
          <button id="logout-btn" onClick={handleLogout} className="btn btn-outline btn-sm">
            Logout
          </button>
        </div>
      </nav>

      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Tasks</h1>
            <p className="page-subtitle">
              {pagination.total ?? 0} task{pagination.total !== 1 ? 's' : ''} total
            </p>
          </div>
          <button id="create-task-btn" onClick={openCreate} className="btn btn-primary">
            + New Task
          </button>
        </div>

        {/* ── Filters ── */}
        <div className="filters">
          <select
            id="filter-status"
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
            className="filter-select"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            id="filter-priority"
            value={filterPriority}
            onChange={(e) => { setFilterPriority(e.target.value); setPage(1); }}
            className="filter-select"
          >
            <option value="">All Priorities</option>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <button
            id="clear-filters-btn"
            className="btn btn-ghost btn-sm"
            onClick={() => { setFilterStatus(''); setFilterPriority(''); setPage(1); }}
          >
            Clear filters
          </button>
        </div>

        {/* ── Task Grid ── */}
        {loadingTasks ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p className="empty-icon">📋</p>
            <p>No tasks found. Create your first one!</p>
          </div>
        ) : (
          <div className="task-grid">
            {tasks.map((task) => (
              <div className="task-card" key={task._id} id={`task-${task._id}`}>
                <div className="task-card-header">
                  <h3 className="task-title">{task.title}</h3>
                  <div className="task-badges">
                    <span className={`badge ${statusClass(task.status)}`}>{task.status}</span>
                    <span className={`badge ${priorityClass(task.priority)}`}>{task.priority}</span>
                  </div>
                </div>
                {task.description && (
                  <p className="task-desc">{task.description}</p>
                )}
                {isAdmin && task.owner && (
                  <p className="task-owner">👤 {task.owner.name}</p>
                )}
                <div className="task-card-footer">
                  <span className="task-date">
                    {new Date(task.createdAt).toLocaleDateString()}
                  </span>
                  <div className="task-actions">
                    <button
                      id={`edit-task-${task._id}`}
                      onClick={() => openEdit(task)}
                      className="btn btn-ghost btn-sm"
                    >
                      Edit
                    </button>
                    <button
                      id={`delete-task-${task._id}`}
                      onClick={() => handleDelete(task._id)}
                      className="btn btn-danger btn-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Pagination ── */}
        {pagination.totalPages > 1 && (
          <div className="pagination">
            <button
              id="prev-page-btn"
              className="btn btn-ghost btn-sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ← Prev
            </button>
            <span className="page-info">Page {page} of {pagination.totalPages}</span>
            <button
              id="next-page-btn"
              className="btn btn-ghost btn-sm"
              disabled={page === pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next →
            </button>
          </div>
        )}
      </main>

      {/* ── Task Modal ── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTask ? 'Edit Task' : 'New Task'}</h2>
              <button
                id="close-modal-btn"
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="modal-form">
              {formError && <div className="alert alert-error">{formError}</div>}

              <div className="form-group">
                <label htmlFor="task-title">Title *</label>
                <input
                  id="task-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="What needs to be done?"
                  required
                  maxLength={100}
                />
              </div>

              <div className="form-group">
                <label htmlFor="task-description">Description</label>
                <textarea
                  id="task-description"
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Optional details..."
                  rows={3}
                  maxLength={500}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="task-status">Status</label>
                  <select
                    id="task-status"
                    value={form.status}
                    onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    value={form.priority}
                    onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                  >
                    {PRIORITY_OPTIONS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button id="save-task-btn" type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <span className="btn-spinner" /> : editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

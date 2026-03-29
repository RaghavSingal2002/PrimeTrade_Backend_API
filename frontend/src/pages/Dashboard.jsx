import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { taskAPI, userAPI } from '../services/api'
import { Button, Badge, Spinner, Alert, Select } from '../components/UI'
import TaskForm from '../components/TaskForm'

function StatCard({ label, value, color }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '18px 22px',
      borderLeft: `3px solid ${color || 'var(--border)'}`,
    }}>
      <div style={{ fontSize: 26, fontFamily: 'var(--mono)', fontWeight: 700, color: color || 'var(--text)' }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
    </div>
  )
}

function TaskRow({ task, onEdit, onDelete }) {
  return (
    <div className="fade-in" style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 18px', borderBottom: '1px solid var(--border)',
      transition: 'background 0.15s',
    }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 2 }}>{task.title}</div>
        {task.description && <div style={{ color: 'var(--text-muted)', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{task.description}</div>}
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
        <Badge value={task.priority} />
        <Badge value={task.status} />
        <button onClick={() => onEdit(task)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13, padding: '4px 8px' }}>Edit</button>
        <button onClick={() => onDelete(task.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 13, padding: '4px 8px' }}>Del</button>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [adminUsers, setAdminUsers] = useState([])
  const [tab, setTab] = useState('tasks')

  const fetchTasks = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const params = { page, per_page: 10 }
      if (statusFilter) params.status = statusFilter
      if (priorityFilter) params.priority = priorityFilter
      const { data } = await taskAPI.list(params)
      setTasks(data.tasks)
      setTotal(data.total)
    } catch { setError('Failed to load tasks') }
    finally { setLoading(false) }
  }, [page, statusFilter, priorityFilter])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  useEffect(() => {
    if (tab === 'admin' && user?.role === 'admin') {
      userAPI.listAll().then(r => setAdminUsers(r.data)).catch(() => {})
    }
  }, [tab, user])

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return
    try { await taskAPI.delete(id); fetchTasks() }
    catch { setError('Failed to delete task') }
  }

  const handleEdit = (task) => { setEditTask(task); setFormOpen(true) }
  const handleNew = () => { setEditTask(null); setFormOpen(true) }
  const handleLogout = () => { logout(); navigate('/login') }

  const stats = {
    total, done: tasks.filter(t => t.status === 'done').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    high: tasks.filter(t => t.priority === 'high').length,
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 28px', height: 56, borderBottom: '1px solid var(--border)',
        background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(8px)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 16, color: 'var(--accent)' }}>
          PRIME<span style={{ color: 'var(--text)' }}>TRADE</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {user?.username} · <Badge value={user?.role} />
          </span>
          <Button variant="ghost" onClick={handleLogout} style={{ padding: '6px 14px', fontSize: 13 }}>Logout</Button>
        </div>
      </nav>

      <main style={{ flex: 1, maxWidth: 1000, margin: '0 auto', width: '100%', padding: '32px 20px' }}>
        {/* Tabs */}
        {user?.role === 'admin' && (
          <div style={{ display: 'flex', gap: 2, marginBottom: 28, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
            {['tasks', 'admin'].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{
                padding: '8px 20px', background: 'none', border: 'none',
                borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
                color: tab === t ? 'var(--accent)' : 'var(--text-muted)',
                fontFamily: 'var(--mono)', fontSize: 12, cursor: 'pointer',
                textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: -1,
              }}>
                {t === 'tasks' ? 'My Tasks' : 'Admin Panel'}
              </button>
            ))}
          </div>
        )}

        {tab === 'tasks' && (
          <>
            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 14, marginBottom: 28 }}>
              <StatCard label="Total Tasks" value={total} color="var(--accent)" />
              <StatCard label="In Progress" value={stats.inProgress} color="var(--warn)" />
              <StatCard label="Completed" value={stats.done} color="var(--accent)" />
              <StatCard label="High Priority" value={stats.high} color="var(--danger)" />
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <Select label="Status" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }} style={{ width: 160 }}>
                <option value="">All Statuses</option>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </Select>
              <Select label="Priority" value={priorityFilter} onChange={e => { setPriorityFilter(e.target.value); setPage(1) }} style={{ width: 160 }}>
                <option value="">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
              <div style={{ marginLeft: 'auto' }}>
                <Button onClick={handleNew}>+ New Task</Button>
              </div>
            </div>

            <Alert type="error" message={error} />

            {/* Task list */}
            <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><Spinner size={28} /></div>
              ) : tasks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>✓</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>No tasks found</div>
                  <div style={{ fontSize: 12, marginTop: 6 }}>Create one to get started</div>
                </div>
              ) : tasks.map(t => <TaskRow key={t.id} task={t} onEdit={handleEdit} onDelete={handleDelete} />)}
            </div>

            {/* Pagination */}
            {total > 10 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 20 }}>
                <Button variant="ghost" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ padding: '6px 16px' }}>← Prev</Button>
                <span style={{ padding: '8px 16px', fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--mono)' }}>
                  {page} / {Math.ceil(total / 10)}
                </span>
                <Button variant="ghost" onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 10)} style={{ padding: '6px 16px' }}>Next →</Button>
              </div>
            )}
          </>
        )}

        {/* Admin Panel */}
        {tab === 'admin' && user?.role === 'admin' && (
          <div>
            <h2 style={{ fontFamily: 'var(--mono)', fontSize: 15, marginBottom: 20, color: 'var(--accent)' }}>// User Management</h2>
            <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              {adminUsers.map(u => (
                <div key={u.id} style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px',
                  borderBottom: '1px solid var(--border)', fontSize: 14,
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500 }}>{u.username}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{u.email}</div>
                  </div>
                  <Badge value={u.role} />
                  <Badge value={u.is_active ? 'active' : 'inactive'} />
                  <span style={{ fontSize: 12, color: 'var(--text-dim)', fontFamily: 'var(--mono)' }}>ID:{u.id}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <TaskForm open={formOpen} onClose={() => setFormOpen(false)} task={editTask} onSaved={fetchTasks} />
    </div>
  )
}

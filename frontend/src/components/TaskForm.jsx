import { useState, useEffect } from 'react'
import { taskAPI } from '../services/api'
import { Modal, Input, Select, Button, Alert } from './UI'

export default function TaskForm({ open, onClose, task, onSaved }) {
  const [form, setForm] = useState({ title: '', description: '', status: 'todo', priority: 'medium' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (task) setForm({ title: task.title, description: task.description || '', status: task.status, priority: task.priority })
    else setForm({ title: '', description: '', status: 'todo', priority: 'medium' })
    setError('')
  }, [task, open])

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) { setError('Title is required'); return }
    setLoading(true); setError('')
    try {
      if (task) await taskAPI.update(task.id, form)
      else await taskAPI.create(form)
      onSaved()
      onClose()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save task')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={task ? 'Edit Task' : 'New Task'}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Alert type="error" message={error} />
        <Input label="Title" value={form.title} onChange={set('title')} placeholder="Task title..." required />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Description</label>
          <textarea
            value={form.description}
            onChange={set('description')}
            placeholder="Optional description..."
            rows={3}
            style={{
              background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              padding: '10px 14px', color: 'var(--text)', fontFamily: 'var(--sans)', fontSize: 14,
              resize: 'vertical', outline: 'none',
            }}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Select label="Status" value={form.status} onChange={set('status')}>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </Select>
          <Select label="Priority" value={form.priority} onChange={set('priority')}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>{task ? 'Save Changes' : 'Create Task'}</Button>
        </div>
      </form>
    </Modal>
  )
}

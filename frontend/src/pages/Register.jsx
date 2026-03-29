import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button, Input, Alert, Card } from '../components/UI'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', username: '', password: '' })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.email.includes('@')) e.email = 'Invalid email'
    if (!/^[a-zA-Z0-9_]{3,50}$/.test(form.username)) e.username = '3-50 chars, alphanumeric/_'
    if (form.password.length < 8) e.password = 'Min 8 characters'
    else if (!/[A-Z]/.test(form.password)) e.password = 'Need at least one uppercase letter'
    else if (!/\d/.test(form.password)) e.password = 'Need at least one digit'
    return e
  }

  const handle = async (e) => {
    e.preventDefault()
    const v = validate()
    if (Object.keys(v).length) { setErrors(v); return }
    setApiError(''); setLoading(true)
    try {
      await register(form.email, form.username, form.password)
      navigate('/dashboard')
    } catch (err) {
      setApiError(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420 }} className="fade-in">
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 22, color: 'var(--accent)' }}>
            PRIME<span style={{ color: 'var(--text)' }}>TRADE</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 6 }}>Create your account</p>
        </div>

        <Card>
          <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Alert type="error" message={apiError} />
            <Input label="Email" type="email" placeholder="you@example.com"
              value={form.email} onChange={set('email')} error={errors.email} required />
            <Input label="Username" placeholder="raghav_singal"
              value={form.username} onChange={set('username')} error={errors.username} required />
            <Input label="Password" type="password" placeholder="Min 8 chars, 1 uppercase, 1 digit"
              value={form.password} onChange={set('password')} error={errors.password} required />
            <Button type="submit" loading={loading} style={{ width: '100%', marginTop: 4 }}>
              Create Account
            </Button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--text-muted)' }}>
            Have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Sign in</Link>
          </p>
        </Card>
      </div>
    </div>
  )
}

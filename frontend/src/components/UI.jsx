import { useState } from 'react'

/* ── Spinner ── */
export function Spinner({ size = 20 }) {
  return (
    <span style={{
      display: 'inline-block',
      width: size, height: size,
      border: '2px solid var(--border-bright)',
      borderTopColor: 'var(--accent)',
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
    }} />
  )
}

/* ── Button ── */
export function Button({ children, variant = 'primary', loading, style, ...props }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, padding: '10px 20px', borderRadius: 'var(--radius)',
    fontFamily: 'var(--sans)', fontSize: 14, fontWeight: 500,
    cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.18s ease', border: 'none', ...style,
  }
  const variants = {
    primary: { background: 'var(--accent)', color: '#000', opacity: loading ? 0.6 : 1 },
    ghost: { background: 'transparent', color: 'var(--text)', border: '1px solid var(--border-bright)' },
    danger: { background: 'var(--danger-dim)', color: 'var(--danger)', border: '1px solid var(--danger)' },
  }
  return (
    <button style={{ ...base, ...variants[variant] }} disabled={loading} {...props}>
      {loading ? <Spinner size={16} /> : children}
    </button>
  )
}

/* ── Input ── */
export function Input({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</label>}
      <input
        style={{
          background: 'var(--bg-card)', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
          borderRadius: 'var(--radius)', padding: '10px 14px', color: 'var(--text)',
          fontFamily: 'var(--sans)', fontSize: 14, outline: 'none', transition: 'border 0.18s',
          width: '100%',
        }}
        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--danger)' : 'var(--border)'}
        {...props}
      />
      {error && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{error}</span>}
    </div>
  )
}

/* ── Select ── */
export function Select({ label, children, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</label>}
      <select style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
        padding: '10px 14px', color: 'var(--text)', fontFamily: 'var(--sans)', fontSize: 14,
        outline: 'none', cursor: 'pointer', width: '100%',
      }} {...props}>
        {children}
      </select>
    </div>
  )
}

/* ── Card ── */
export function Card({ children, style }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: 24, ...style,
    }}>
      {children}
    </div>
  )
}

/* ── Badge ── */
const BADGE_COLORS = {
  todo: { bg: 'var(--bg-hover)', color: 'var(--text-muted)' },
  in_progress: { bg: 'var(--warn-dim)', color: 'var(--warn)' },
  done: { bg: 'var(--accent-dim)', color: 'var(--accent)' },
  low: { bg: 'var(--bg-hover)', color: 'var(--text-muted)' },
  medium: { bg: 'var(--warn-dim)', color: 'var(--warn)' },
  high: { bg: 'var(--danger-dim)', color: 'var(--danger)' },
  user: { bg: 'var(--bg-hover)', color: 'var(--text-muted)' },
  admin: { bg: 'var(--accent-dim)', color: 'var(--accent)' },
}

export function Badge({ value }) {
  const c = BADGE_COLORS[value] || BADGE_COLORS.user
  return (
    <span style={{
      ...c, padding: '3px 10px', borderRadius: 20,
      fontSize: 11, fontWeight: 600, fontFamily: 'var(--mono)',
      textTransform: 'uppercase', letterSpacing: '0.06em',
    }}>
      {value?.replace('_', ' ')}
    </span>
  )
}

/* ── Alert ── */
export function Alert({ type = 'error', message }) {
  if (!message) return null
  const colors = {
    error: { bg: 'var(--danger-dim)', border: 'var(--danger)', color: 'var(--danger)' },
    success: { bg: 'var(--accent-dim)', border: 'var(--accent)', color: 'var(--accent)' },
  }
  const c = colors[type]
  return (
    <div style={{
      background: c.bg, border: `1px solid ${c.border}`, color: c.color,
      borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: 13,
    }}>
      {message}
    </div>
  )
}

/* ── Modal ── */
export function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
      backdropFilter: 'blur(4px)',
    }}>
      <div onClick={e => e.stopPropagation()} className="fade-in" style={{
        background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
        borderRadius: 'var(--radius-lg)', padding: 28, width: '100%', maxWidth: 460,
        boxShadow: 'var(--shadow)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontFamily: 'var(--mono)', fontSize: 15 }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 20 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

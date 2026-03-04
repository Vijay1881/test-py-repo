import React from 'react'
import { messagesAPI, authAPI } from '../api'

export default function Dashboard(){
  const [stats, setStats] = React.useState(null)
  const [user, setUser] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState(null)

  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      setError(null)
      try {
        const [statsRes, userRes] = await Promise.all([
          messagesAPI.dashboard(),
          authAPI.me()
        ])
        setStats(statsRes.data)
        setUser(userRes.data)
      } catch(e) {
        setError(e.response?.data?.detail || 'Failed to load dashboard')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const statCard = (label, value, color, icon) => (
    <div style={{
      flex: 1,
      minWidth: '200px',
      padding: 'var(--spacing-xl)',
      background: 'linear-gradient(135deg, ' + color + ' 0%, ' + color + 'dd 100%)',
      color: 'white',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-md)',
      transition: 'var(--transition)',
      cursor: 'pointer',
      border: 'none'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-5px)'
      e.currentTarget.style.boxShadow = 'var(--shadow-lg)'
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)'
      e.currentTarget.style.boxShadow = 'var(--shadow-md)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
        <div>
          <p style={{ margin: '0 0 var(--spacing-md) 0', fontSize: '12px', opacity: 0.9, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</p>
          <h2 style={{ margin: 0, fontSize: '32px', fontWeight: '700' }}>{value}</h2>
        </div>
        <div style={{ fontSize: '32px' }}>{icon}</div>
      </div>
    </div>
  )

  return (
    <div>
      <div style={{ marginBottom: 'var(--spacing-2xl)' }}>
        <h2 style={{ marginBottom: 'var(--spacing-md)' }}>Dashboard</h2>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Welcome back! Here's your social media overview.</p>
      </div>

      {user && (
        <div style={{
          padding: 'var(--spacing-xl)',
          background: 'white',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: 'var(--spacing-2xl)',
          borderLeft: '4px solid var(--primary)'
        }}>
          <h4 style={{ margin: '0 0 var(--spacing-md) 0' }}>👋 Welcome, {user.first_name || user.username}!</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--spacing-lg)' }}>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '12px', margin: '0 0 var(--spacing-xs) 0' }}>Email</p>
              <p style={{ margin: 0, fontWeight: '500' }}>{user.email}</p>
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '12px', margin: '0 0 var(--spacing-xs) 0' }}>Role</p>
              <p style={{ margin: 0, fontWeight: '500' }}>
                <span style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', padding: '2px 8px', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}>
                  {user.role || 'User'}
                </span>
              </p>
            </div>
            {user.company && (
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '12px', margin: '0 0 var(--spacing-xs) 0' }}>Company</p>
                <p style={{ margin: 0, fontWeight: '500' }}>{user.company}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {error && (
        <div style={{
          padding: 'var(--spacing-lg)',
          background: '#fef2f2',
          color: '#7f1d1d',
          borderLeft: '4px solid var(--danger)',
          borderRadius: 'var(--radius-md)',
          marginBottom: 'var(--spacing-lg)'
        }}>
          {error}
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid #e5e7eb',
            borderTop: '3px solid var(--primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto var(--spacing-lg) auto'
          }}></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading dashboard...</p>
        </div>
      )}

      {stats && (
        <>
          <div style={{ marginBottom: 'var(--spacing-2xl)' }}>
            <h3 style={{ marginBottom: 'var(--spacing-lg)' }}>📊 Message Statistics</h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 'var(--spacing-lg)'
            }}>
              {statCard('Total Messages', stats.total_messages, 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', '📨')}
              {statCard('Draft', stats.draft_messages, 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', '📝')}
              {statCard('Scheduled', stats.scheduled_messages, 'linear-gradient(135deg, #ffd89b 0%, #ff6b9d 100%)', '⏰')}
              {statCard('Posted', stats.posted_messages, 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)', '✅')}
            </div>
          </div>

          {stats.failed_messages > 0 && (
            <div style={{
              padding: 'var(--spacing-xl)',
              background: '#fef2f2',
              borderLeft: '4px solid var(--danger)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: 'var(--spacing-2xl)'
            }}>
              <h4 style={{ color: '#7f1d1d', marginTop: 0 }}>⚠️ Failed Messages</h4>
              <p style={{ color: '#7f1d1d', margin: 0 }}>You have {stats.failed_messages} failed message(s). Please review and retry.</p>
            </div>
          )}

          <div style={{
            background: 'white',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--spacing-xl)',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h3 style={{ marginTop: 0 }}> Quick Start Guide</h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 'var(--spacing-lg)'
            }}>
              {[
                {
                  icon: '✍️',
                  title: 'Create Messages',
                  desc: 'Write and schedule posts to multiple platforms simultaneously',
                  link: 'compose'
                },
                {
                  icon: '👥',
                  title: 'Manage Clients',
                  desc: 'Organize and track all your client accounts in one place',
                  link: 'clients'
                },
                {
                  icon: '🔗',
                  title: 'Connect Accounts',
                  desc: 'Link your social media accounts (Facebook, Instagram, etc)',
                  link: 'social'
                },
                {
                  icon: '📰',
                  title: 'View Messages',
                  desc: 'Monitor all your posts and their performance metrics',
                  link: 'feed'
                }
              ].map((item, i) => (
                <div key={i} style={{
                  padding: 'var(--spacing-lg)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  textAlign: 'center',
                  transition: 'var(--transition)',
                  cursor: 'pointer',
                  background: '#f9fafb'
                }}>
                  <div style={{ fontSize: '40px', marginBottom: 'var(--spacing-md)' }}>{item.icon}</div>
                  <h5 style={{ margin: '0 0 var(--spacing-sm) 0' }}>{item.title}</h5>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '12px', margin: 0 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

import React from 'react'
import { authAPI, setAuthToken } from '../api'

export default function Login({ onSuccess }){
  const [activeTab, setActiveTab] = React.useState('login')
  const [username, setUsername] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [firstName, setFirstName] = React.useState('')
  const [lastName, setLastName] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [status, setStatus] = React.useState(null)
  const [loading, setLoading] = React.useState(false)


  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)
    try {
      console.log('🔄 Attempting login with:', { username })
      const res = await authAPI.login(username, password)
      console.log('✅ Login response:', res.data)
      
      const token = res.data.access
      if(!token) throw new Error('No token in response')
      
      setAuthToken(token, res.data.refresh)
      setStatus('✅ Logged in successfully!')
      setTimeout(() => {
        onSuccess && onSuccess(token)
      }, 500)
    } catch(e) {
      console.error('❌ Login error:', e)
      const errorMsg = 
        e.response?.data?.detail || 
        e.response?.data?.non_field_errors?.[0] || 
        e.response?.data?.username?.[0] ||
        e.message || 
        'Network error or server unreachable'
      setStatus('❌ Login failed: ' + errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)
    
    if(password !== confirmPassword) {
      setStatus('❌ Passwords do not match')
      setLoading(false)
      return
    }

    try {
      console.log('🔄 Attempting registration with:', { username, email })
      const res = await authAPI.register(username, password, confirmPassword, email, firstName, lastName)
      console.log('✅ Register response:', res.data)
      
      const loginRes = await authAPI.login(username, password)
      const token = loginRes.data.access
      setAuthToken(token, loginRes.data.refresh)
      setStatus('✅ Account created and logged in!')
      setTimeout(() => {
        onSuccess && onSuccess(token)
      }, 500)
    } catch(e) {
      console.error('❌ Register error:', e)
      const errorMsg = 
        (typeof e.response?.data === 'object' ? Object.values(e.response?.data || {})[0]?.[0] : e.response?.data?.detail) ||
        e.message || 
        'Registration failed or server unreachable'
      setStatus('❌ Registration failed: ' + errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '12px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    fontSize: '14px',
    marginBottom: '12px',
    transition: 'var(--transition)',
    background: 'white',
    fontFamily: 'var(--font-family)'
  }

  return (
    <div style={{
      maxWidth: '420px',
      width: '100%',
      background: 'white',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-xl)',
      overflow: 'hidden',
      animation: 'slideIn 0.4s ease-out'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
        color: 'white',
        padding: 'var(--spacing-xl)',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '48px', marginBottom: 'var(--spacing-md)' }}>📢</div>
        <h1 style={{ margin: '0 0 var(--spacing-sm) 0', fontSize: '28px' }}>Broadcast</h1>
        <p style={{ margin: 0, fontSize: '14px', opacity: 0.9 }}>Social Media Broadcasting Platform</p>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border)',
        background: '#f9fafb'
      }}>
        <button
          onClick={() => setActiveTab('login')}
          style={{
            flex: 1,
            padding: 'var(--spacing-lg)',
            border: 'none',
            background: activeTab === 'login' ? 'white' : 'transparent',
            color: activeTab === 'login' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: activeTab === 'login' ? '600' : '500',
            cursor: 'pointer',
            borderBottom: activeTab === 'login' ? '3px solid var(--primary)' : 'none',
            transition: 'var(--transition)'
          }}
        >
          🔓 Login
        </button>
        <button
          onClick={() => setActiveTab('register')}
          style={{
            flex: 1,
            padding: 'var(--spacing-lg)',
            border: 'none',
            background: activeTab === 'register' ? 'white' : 'transparent',
            color: activeTab === 'register' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: activeTab === 'register' ? '600' : '500',
            cursor: 'pointer',
            borderBottom: activeTab === 'register' ? '3px solid var(--primary)' : 'none',
            transition: 'var(--transition)'
          }}
        >
          📝 Register
        </button>
      </div>

      {/* Content */}
      <div style={{ padding: 'var(--spacing-xl)' }}>
        {activeTab === 'login' && (
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
              <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontWeight: '500', fontSize: '14px' }}>Username</label>
              <input 
                placeholder="Enter your username" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                style={inputStyle}
                required
              />
            </div>
            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
              <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontWeight: '500', fontSize: '14px' }}>Password</label>
              <input 
                placeholder="Enter your password" 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                style={inputStyle}
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                marginTop: 'var(--spacing-lg)',
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                transition: 'var(--transition)'
              }}
            >
              {loading ? '⏳ Logging in...' : '🔓 Login'}
            </button>
          </form>
        )}

        {activeTab === 'register' && (
          <form onSubmit={handleRegister}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
              <div>
                <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontWeight: '500', fontSize: '14px' }}>First Name</label>
                <input 
                  placeholder="First name" 
                  value={firstName} 
                  onChange={e => setFirstName(e.target.value)} 
                  style={{...inputStyle, marginBottom: 0}}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontWeight: '500', fontSize: '14px' }}>Last Name</label>
                <input 
                  placeholder="Last name" 
                  value={lastName} 
                  onChange={e => setLastName(e.target.value)} 
                  style={{...inputStyle, marginBottom: 0}}
                />
              </div>
            </div>
            
            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
              <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontWeight: '500', fontSize: '14px' }}>Username</label>
              <input 
                placeholder="Choose a username" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                style={inputStyle}
                required
              />
            </div>

            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
              <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontWeight: '500', fontSize: '14px' }}>Email</label>
              <input 
                placeholder="your@email.com" 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                style={inputStyle}
                required
              />
            </div>

            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
              <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontWeight: '500', fontSize: '14px' }}>Password</label>
              <input 
                placeholder="Create a password" 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                style={inputStyle}
                required
              />
            </div>

            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
              <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontWeight: '500', fontSize: '14px' }}>Confirm Password</label>
              <input 
                placeholder="Confirm password" 
                type="password" 
                value={confirmPassword} 
                onChange={e => setConfirmPassword(e.target.value)} 
                style={inputStyle}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                marginTop: 'var(--spacing-lg)',
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                transition: 'var(--transition)'
              }}
            >
              {loading ? '⏳ Creating account...' : '📝 Create Account'}
            </button>
          </form>
        )}

        {status && (
          <div style={{
            marginTop: 'var(--spacing-lg)',
            padding: 'var(--spacing-md)',
            borderRadius: 'var(--radius-md)',
            background: status.includes('failed') ? '#fef2f2' : '#ecfdf5',
            color: status.includes('failed') ? '#7f1d1d' : '#065f46',
            border: '1px solid ' + (status.includes('failed') ? '#fecaca' : '#a7f3d0'),
            fontSize: '14px',
            animation: 'slideIn 0.3s ease-out',
            wordBreak: 'break-word'
          }}>
            {status}
          </div>
        )}

        {/* <div style={{
          marginTop: 'var(--spacing-lg)',
          padding: 'var(--spacing-lg)',
          background: '#fff7ed',
          borderRadius: 'var(--radius-md)',
          borderLeft: '4px solid #ea580c',
          fontSize: '12px',
          color: 'var(--text-secondary)'
        }}>

        </div> */}

        <div style={{
          marginTop: 'var(--spacing-lg)',
          padding: 'var(--spacing-lg)',
          background: '#f0f9ff',
          borderRadius: 'var(--radius-md)',
          borderLeft: '4px solid var(--primary)',
          fontSize: '12px',
          color: 'var(--text-secondary)'
        }}>
          <p style={{ margin: 0, marginBottom: 'var(--spacing-xs)', fontWeight: '500' }}>💡 Demo Credentials</p>
          <p style={{ margin: 0, marginBottom: 'var(--spacing-xs)' }}>Username: <code style={{ background: 'white', padding: '2px 4px', borderRadius: '2px' }}>admin</code></p>
          <p style={{ margin: 0 }}>Password: <code style={{ background: 'white', padding: '2px 4px', borderRadius: '2px' }}>admin</code></p>
        </div>
      </div>
    </div>
  )
}

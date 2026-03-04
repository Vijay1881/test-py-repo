import React from 'react'
import Feed from './pages/Feed'
import Compose from './pages/Compose'
import Clients from './pages/Clients'
import SocialAccounts from './pages/SocialAccounts'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import { setAuthToken, authAPI } from './api'

export default function App(){
  const [route, setRoute] = React.useState('dashboard')
  const [loggedIn, setLoggedIn] = React.useState(false)
  const [user, setUser] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [initialized, setInitialized] = React.useState(false)

  // define role-based theme variable sets
  const themes = {
    admin: {
      '--primary': '#4f46e5',
      '--primary-dark': '#4338ca',
      '--background': '#1f2937',
      '--text-primary': '#f3f4f6'
    },
    user: {
      '--primary': '#6366f1',
      '--primary-dark': '#4f46e5',
      '--background': '#f3f4f6',
      '--text-primary': '#1f2937'
    },
    client: {
      '--primary': '#10b981',
      '--primary-dark': '#059669',
      '--background': '#ffffff',
      '--text-primary': '#1f2937'
    }
  }

  const applyTheme = (role) => {
    const theme = themes[role] || themes.user
    Object.entries(theme).forEach(([k, v]) => {
      document.documentElement.style.setProperty(k, v)
    })
  }

  // Initialize: Check if user has a valid token and auto-login
  React.useEffect(() => {
    const checkAndAutoLogin = async () => {
      const token = localStorage.getItem('broadcast_token')
      
      if(token) {
        try {
          console.log('🔄 Auto-login: Validating token...')
          const res = await authAPI.me()
          setUser(res.data)
          setLoggedIn(true)
          applyTheme(res.data.role)
          console.log('✅ Auto-login successful!')
        } catch(err) {
          console.log('❌ Token validation failed, clearing token')
          setAuthToken(null)
          setLoggedIn(false)
          applyTheme('user')
        }
      } else {
        applyTheme('user')
      }
      
      setInitialized(true)
      setLoading(false)
    }
    
    checkAndAutoLogin()
  }, [])

  // Update user data when logged in status changes
  React.useEffect(() => {
    if(loggedIn && !user) {
      authAPI.me()
        .then(res => {
          setUser(res.data)
          applyTheme(res.data.role)
          setLoading(false)
        })
        .catch(() => {
          setAuthToken(null)
          setLoggedIn(false)
          setLoading(false)
        })
    }
  }, [loggedIn])

  const handleLogin = (token) => {
    setAuthToken(token)
    setLoading(true)
    setLoggedIn(true)
    setRoute('dashboard')
  }

  const logout = () => {
    setAuthToken(null)
    setLoggedIn(false)
    setUser(null)
    setRoute('dashboard')
    setLoading(false)
  }

  if(loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: '#f3f4f6'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid #e5e7eb',
            borderTop: '4px solid var(--primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto var(--spacing-lg) auto'
          }}></div>
          <p style={{ color: 'var(--text-secondary)' }}>Checking login status...</p>
        </div>
      </div>
    )
  }

  if(!loggedIn) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: 'var(--spacing-lg)'
      }}>
        <Login onSuccess={handleLogin} />
      </div>
    )
  }

  const routes = {
    dashboard: { label: '📊 Dashboard', icon: '📊' },
    compose: { label: '✍️ Compose', icon: '✍️' },
    feed: { label: '📰 Messages', icon: '📰' },
    clients: { label: '👥 Clients', icon: '👥' },
    social: { label: '🔗 Social', icon: '🔗' },
  }

  return (
    <div style={{ 
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      backgroundColor: '#f3f4f6'
    }}>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
        color: 'white',
        padding: 'var(--spacing-xl)',
        boxShadow: 'var(--shadow-lg)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
            <div style={{
              fontSize: '28px',
              fontWeight: 'bold',
              background: 'rgba(255, 255, 255, 0.2)',
              width: '50px',
              height: '50px',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              📢
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>Broadcast</h1>
              <p style={{ margin: 0, fontSize: '12px', opacity: 0.9 }}>Social Media Broadcasting</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-lg)' }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: 0, fontSize: '14px', fontWeight: '500' }}>
                {user?.first_name || user?.username}
              </p>
              <p style={{ margin: 0, fontSize: '12px', opacity: 0.8 }}>
                {user?.role || 'User'}
              </p>
            </div>
            <button 
              onClick={logout}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                padding: 'var(--spacing-sm) var(--spacing-md)',
                borderRadius: 'var(--radius-md)',
                fontSize: '12px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'var(--transition)'
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.3)'}
              onMouseLeave={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.2)'}
            >
              🚪 Logout
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{
          marginTop: 'var(--spacing-lg)',
          display: 'flex',
          gap: 'var(--spacing-md)',
          flexWrap: 'wrap',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          paddingTop: 'var(--spacing-lg)'
        }}>
          {Object.entries(routes).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setRoute(key)}
              style={{
                background: route === key ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                color: 'white',
                border: 'none',
                padding: 'var(--spacing-sm) var(--spacing-md)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: route === key ? '600' : '500',
                transition: 'var(--transition)',
                borderBottom: route === key ? '2px solid white' : '2px solid transparent'
              }}
              onMouseEnter={(e) => route !== key && (e.target.style.background = 'rgba(255, 255, 255, 0.1)')}
              onMouseLeave={(e) => route !== key && (e.target.style.background = 'transparent')}
            >
              {val.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main style={{
        flex: 1,
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto',
        padding: 'var(--spacing-xl)',
        paddingTop: 'var(--spacing-2xl)'
      }}>
        {route === 'dashboard' && <Dashboard />}
        {route === 'compose' && <Compose />}
        {route === 'feed' && <Feed />}
        {route === 'clients' && <Clients />}
        {route === 'social' && <SocialAccounts />}
      </main>

      {/* Footer */}
      <footer style={{
        background: 'linear-gradient(135deg, var(--dark) 0%, #374151 100%)',
        color: 'white',
        textAlign: 'center',
        padding: 'var(--spacing-xl)',
        fontSize: '12px',
        borderTop: '1px solid #e5e7eb'
      }}>
        <p style={{ margin: 0, marginBottom: 'var(--spacing-sm)' }}>
          © 2024 Broadcast - Social Media Broadcasting Platform
        </p>
        <p style={{ margin: 0, opacity: 0.7 }}>
          Manage all your social media posts from one dashboard
        </p>
      </footer>
    </div>
  )
}

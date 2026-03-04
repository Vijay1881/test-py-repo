import React from 'react'
import { socialAPI } from '../api'

export default function SocialAccounts(){
  const [accounts, setAccounts] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState(null)
  const [showForm, setShowForm] = React.useState(false)
  const [formData, setFormData] = React.useState({
    platform: 'facebook',
    account_name: '',
    access_token: ''
  })

  const loadAccounts = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await socialAPI.list()
      const accountData = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : [])
      setAccounts(accountData)
    } catch(e) {
      setError(e.response?.data?.detail || 'Failed to load accounts')
      setAccounts([])
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadAccounts()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await socialAPI.create(formData)
      setFormData({ platform: 'facebook', account_name: '', access_token: '' })
      setShowForm(false)
      loadAccounts()
    } catch(e) {
      setError(e.response?.data?.detail || 'Failed to add account')
    }
  }

  const handleDisconnect = async (id) => {
    if(confirm('Disconnect this account?')) {
      try {
        await socialAPI.disconnect(id)
        loadAccounts()
      } catch(e) {
        alert('Failed to disconnect: ' + (e.response?.data?.detail || e.message))
      }
    }
  }

  const handleReconnect = async (id) => {
    try {
      await socialAPI.reconnect(id)
      loadAccounts()
    } catch(e) {
      alert('Failed to reconnect: ' + (e.response?.data?.detail || e.message))
    }
  }

  const inputStyle = { width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ccc' }
  const accountStyle = { padding: '12px', marginBottom: '10px', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: '#f9f9f9' }
  const platformColors = {
    facebook: '#1877f2',
    instagram: '#e1306c',
    twitter: '#1da1f2',
    linkedin: '#0a66c2',
    tiktok: '#000000'
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>Social Media Accounts</h2>
        <button 
          onClick={() => {
            if(showForm) {
              setShowForm(false)
              setFormData({ platform: 'facebook', account_name: '', access_token: '' })
            } else {
              setShowForm(true)
            }
          }}
          style={{ padding: '8px 16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          {showForm ? 'Cancel' : '+ Add Account'}
        </button>
      </div>

      {error && <p style={{ color: 'red', padding: '10px', backgroundColor: '#f8d7da', borderRadius: '4px' }}>{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit} style={{ padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '4px', marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Platform *</label>
          <select 
            value={formData.platform} 
            onChange={e => setFormData({...formData, platform: e.target.value})} 
            style={inputStyle}
            required
          >
            <option value="facebook">Facebook</option>
            <option value="instagram">Instagram</option>
            <option value="twitter">Twitter</option>
            <option value="linkedin">LinkedIn</option>
            <option value="tiktok">TikTok</option>
          </select>

          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Account Name *</label>
          <input 
            placeholder="Your account username/name" 
            value={formData.account_name} 
            onChange={e => setFormData({...formData, account_name: e.target.value})} 
            style={inputStyle}
            required
          />

          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Access Token *</label>
          <textarea 
            placeholder="API access token" 
            value={formData.access_token} 
            onChange={e => setFormData({...formData, access_token: e.target.value})} 
            style={{...inputStyle, height: '80px'}}
            required
          />

          <p style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>
            You'll need to get an access token from the social media platform's developer dashboard.
          </p>

          <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Connect Account
          </button>
        </form>
      )}

      {loading && <p>Loading accounts...</p>}

      {!loading && accounts.length === 0 && <p>No accounts connected yet. Connect one to start posting.</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {accounts.map(account => (
          <li key={account.id} style={accountStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: platformColors[account.platform] || '#999',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '12px'
                }}>
                  {account.platform.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 style={{ margin: '0 0 5px 0' }}>{account.account_name}</h4>
                  <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
                    {account.platform.charAt(0).toUpperCase() + account.platform.slice(1)}
                    {account.is_active ? ' • Connected' : ' • Disconnected'}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '5px' }}>
                {account.is_active ? (
                  <button 
                    onClick={() => handleDisconnect(account.id)}
                    style={{ padding: '6px 12px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Disconnect
                  </button>
                ) : (
                  <button 
                    onClick={() => handleReconnect(account.id)}
                    style={{ padding: '6px 12px', backgroundColor: '#4caf50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Reconnect
                  </button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

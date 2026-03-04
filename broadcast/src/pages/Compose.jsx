import React from 'react'
import { messagesAPI, clientsAPI, socialAPI } from '../api'

export default function Compose(){
  const [title, setTitle] = React.useState('')
  const [content, setContent] = React.useState('')
  const [scheduledTime, setScheduledTime] = React.useState('')
  const [clientId, setClientId] = React.useState('')
  const [selectedAccounts, setSelectedAccounts] = React.useState([])
  const [clients, setClients] = React.useState([])
  const [socialAccounts, setSocialAccounts] = React.useState([])
  const [status, setStatus] = React.useState(null)
  const [loading, setLoading] = React.useState(false)
  const [saveType, setSaveType] = React.useState('draft')

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const [clientsRes, socialRes] = await Promise.all([
          clientsAPI.list(),
          socialAPI.list()
        ])
        setClients(Array.isArray(clientsRes.data) ? clientsRes.data : [])
        const activeAccounts = Array.isArray(socialRes.data) ? socialRes.data.filter(a => a.is_active) : []
        setSocialAccounts(activeAccounts)
      } catch(e) {
        console.error('Failed to load data:', e)
        setClients([])
        setSocialAccounts([])
      }
    }
    loadData()
  }, [])

  const submit = async () => {
    if(!content.trim()) {
      setStatus('Content cannot be empty')
      return
    }

    setLoading(true)
    setStatus(null)
    try {
      const msgData = {
        title: title || 'Untitled',
        content,
        scheduled_time: scheduledTime || new Date().toISOString(),
        status: saveType === 'draft' ? 'draft' : 'scheduled',
        client: clientId ? parseInt(clientId) : null,
      }
      
      const res = await messagesAPI.create(msgData)
      const messageId = res.data.id

      // Link social accounts if any selected
      if(selectedAccounts.length > 0) {
        await Promise.all(selectedAccounts.map(accountId => 
          messagesAPI.update(messageId, { social_accounts: [accountId] })
        ))
      }

      setStatus(`Message ${saveType === 'draft' ? 'saved as draft' : 'scheduled'} successfully!`)
      setTitle('')
      setContent('')
      setScheduledTime('')
      setClientId('')
      setSelectedAccounts([])
      setSaveType('draft')
      setTimeout(() => setStatus(null), 3000)
    } catch(e) {
      setStatus('Error: ' + (e.response?.data?.detail || e.message))
    } finally {
      setLoading(false)
    }
  }

  const toggleAccount = (accountId) => {
    setSelectedAccounts(prev => 
      prev.includes(accountId) 
        ? prev.filter(id => id !== accountId)
        : [...prev, accountId]
    )
  }

  const inputStyle = { padding: '8px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '14px', width: '100%', marginBottom: '10px', boxSizing: 'border-box' }
  const labelStyle = { display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2>Compose Message</h2>
      
      <div>
        <label style={labelStyle}>Title</label>
        <input 
          placeholder="Message title (optional)" 
          value={title} 
          onChange={e => setTitle(e.target.value)} 
          style={inputStyle}
        />

        <label style={labelStyle}>Content</label>
        <textarea 
          placeholder="Write your message content..." 
          value={content} 
          onChange={e => setContent(e.target.value)} 
          rows={8}
          style={inputStyle}
        />

        <label style={labelStyle}>Schedule Time (optional)</label>
        <input 
          type="datetime-local" 
          value={scheduledTime} 
          onChange={e => setScheduledTime(e.target.value)} 
          style={inputStyle}
        />

        <label style={labelStyle}>Client (optional)</label>
        <select 
          value={clientId} 
          onChange={e => setClientId(e.target.value)}
          style={inputStyle}
        >
          <option value="">Select a client...</option>
          {clients.map(c => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.company})
            </option>
          ))}
        </select>

        {socialAccounts.length > 0 && (
          <>
            <label style={labelStyle}>Post to Social Accounts</label>
            <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
              {socialAccounts.map(account => (
                <label key={account.id} style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={selectedAccounts.includes(account.id)} 
                    onChange={() => toggleAccount(account.id)}
                    style={{ marginRight: '8px', cursor: 'pointer' }}
                  />
                  <span>{account.account_name} ({account.platform})</span>
                </label>
              ))}
            </div>
          </>
        )}

        <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
          <button 
            onClick={() => { setSaveType('draft'); submit(); }} 
            disabled={loading}
            style={{ flex: 1, padding: '10px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            {loading && saveType === 'draft' ? 'Saving...' : 'Save as Draft'}
          </button>
          <button 
            onClick={() => { setSaveType('schedule'); submit(); }} 
            disabled={loading}
            style={{ flex: 1, padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            {loading && saveType === 'schedule' ? 'Scheduling...' : 'Schedule Message'}
          </button>
        </div>

        {status && (
          <p style={{ 
            padding: '10px', 
            backgroundColor: status.includes('Error') ? '#f8d7da' : '#d4edda',
            color: status.includes('Error') ? '#721c24' : '#155724',
            borderRadius: '4px'
          }}>
            {status}
          </p>
        )}
      </div>
    </div>
  )
}

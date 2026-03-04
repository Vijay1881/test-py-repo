import React from 'react'
import { messagesAPI } from '../api'

export default function Feed(){
  const [messages, setMessages] = React.useState([])
  const [filter, setFilter] = React.useState('all')
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState(null)

  const loadMessages = async () => {
    setLoading(true)
    setError(null)
    try {
      let res
      if (filter === 'all') {
        res = await messagesAPI.list()
      } else if (filter === 'draft') {
        res = await messagesAPI.drafts()
      } else if (filter === 'scheduled') {
        res = await messagesAPI.scheduled()
      } else if (filter === 'posted') {
        res = await messagesAPI.posted()
      }
      const messageData = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : [])
      setMessages(messageData)
    } catch(e) {
      setError(e.response?.data?.detail || 'Failed to load messages')
      setMessages([])
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadMessages()
  }, [filter])

  const handlePublish = async (id) => {
    try {
      await messagesAPI.publishNow(id)
      loadMessages()
    } catch(e) {
      alert('Failed to publish: ' + (e.response?.data?.detail || e.message))
    }
  }

  const handleDelete = async (id) => {
    if(confirm('Delete this message?')) {
      try {
        await messagesAPI.delete(id)
        loadMessages()
      } catch(e) {
        alert('Failed to delete: ' + (e.response?.data?.detail || e.message))
      }
    }
  }

  const filterStyle = { display: 'flex', gap: '5px', marginBottom: '20px', flexWrap: 'wrap' }
  const filterBtnStyle = (active) => ({ padding: '6px 12px', backgroundColor: active ? '#007bff' : '#f0f0f0', color: active ? 'white' : 'black', border: 'none', borderRadius: '4px', cursor: 'pointer' })
  const messageStyle = { padding: '12px', marginBottom: '10px', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: '#f9f9f9' }
  const statusBadge = (status) => {
    const colors = { draft: '#6c757d', scheduled: '#ff9800', posted: '#4caf50', failed: '#f44336', cancelled: '#9e9e9e' }
    return <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '3px', backgroundColor: colors[status] || '#999', color: 'white', fontSize: '12px', marginRight: '8px' }}>{status}</span>
  }

  return (
    <div>
      <h2>Messages Feed</h2>
      
      <div style={filterStyle}>
        {['all', 'draft', 'scheduled', 'posted'].map(f => (
          <button 
            key={f}
            onClick={() => setFilter(f)}
            style={filterBtnStyle(filter === f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {error && <p style={{ color: 'red', padding: '10px', backgroundColor: '#f8d7da', borderRadius: '4px' }}>{error}</p>}
      
      {loading && <p>Loading messages...</p>}

      {!loading && messages.length === 0 && <p>No messages found.</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {messages.map(m => (
          <li key={m.id} style={messageStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 5px 0' }}>{m.title || 'Untitled'}</h4>
                <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '14px', maxHeight: '60px', overflow: 'hidden' }}>{m.content}</p>
                <div style={{ fontSize: '12px', color: '#888' }}>
                  {statusBadge(m.status)}
                  Created: {new Date(m.created_at).toLocaleDateString()}
                  {m.scheduled_time && ` | Scheduled: ${new Date(m.scheduled_time).toLocaleString()}`}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '5px', marginLeft: '10px' }}>
                {m.status === 'draft' && (
                  <>
                    <button onClick={() => handlePublish(m.id)} style={{ padding: '4px 8px', fontSize: '12px' }}>Publish</button>
                    <button onClick={() => handleDelete(m.id)} style={{ padding: '4px 8px', fontSize: '12px', backgroundColor: '#f44336', color: 'white' }}>Delete</button>
                  </>
                )}
                {m.status === 'scheduled' && (
                  <button onClick={() => handleDelete(m.id)} style={{ padding: '4px 8px', fontSize: '12px', backgroundColor: '#f44336', color: 'white' }}>Cancel</button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

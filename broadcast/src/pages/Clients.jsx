import React from 'react'
import { clientsAPI } from '../api'

export default function Clients(){
  const [clients, setClients] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState(null)
  const [showForm, setShowForm] = React.useState(false)
  const [editingId, setEditingId] = React.useState(null)
  const [formData, setFormData] = React.useState({
    name: '', company: '', email: '', phone: '', address: ''
  })

  const loadClients = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await clientsAPI.list()
      const clientData = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : [])
      setClients(clientData)
    } catch(e) {
      setError(e.response?.data?.detail || 'Failed to load clients')
      setClients([])
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadClients()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if(editingId) {
        await clientsAPI.update(editingId, formData)
      } else {
        await clientsAPI.create(formData)
      }
      setFormData({ name: '', company: '', email: '', phone: '', address: '' })
      setShowForm(false)
      setEditingId(null)
      loadClients()
    } catch(e) {
      setError(e.response?.data?.detail || 'Failed to save client')
    }
  }

  const handleEdit = (client) => {
    setFormData(client)
    setEditingId(client.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if(confirm('Delete this client?')) {
      try {
        await clientsAPI.delete(id)
        loadClients()
      } catch(e) {
        alert('Failed to delete: ' + (e.response?.data?.detail || e.message))
      }
    }
  }

  const inputStyle = { width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ccc' }
  const clientStyle = { padding: '12px', marginBottom: '10px', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: '#f9f9f9' }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>Clients</h2>
        <button 
          onClick={() => {
            if(showForm) {
              setShowForm(false)
              setEditingId(null)
              setFormData({ name: '', company: '', email: '', phone: '', address: '' })
            } else {
              setShowForm(true)
            }
          }}
          style={{ padding: '8px 16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          {showForm ? 'Cancel' : '+ Add Client'}
        </button>
      </div>

      {error && <p style={{ color: 'red', padding: '10px', backgroundColor: '#f8d7da', borderRadius: '4px' }}>{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit} style={{ padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '4px', marginBottom: '20px' }}>
          <input 
            placeholder="Name *" 
            value={formData.name} 
            onChange={e => setFormData({...formData, name: e.target.value})} 
            style={inputStyle}
            required
          />
          <input 
            placeholder="Company" 
            value={formData.company} 
            onChange={e => setFormData({...formData, company: e.target.value})} 
            style={inputStyle}
          />
          <input 
            placeholder="Email *" 
            type="email"
            value={formData.email} 
            onChange={e => setFormData({...formData, email: e.target.value})} 
            style={inputStyle}
            required
          />
          <input 
            placeholder="Phone" 
            value={formData.phone} 
            onChange={e => setFormData({...formData, phone: e.target.value})} 
            style={inputStyle}
          />
          <textarea 
            placeholder="Address" 
            value={formData.address} 
            onChange={e => setFormData({...formData, address: e.target.value})} 
            style={{...inputStyle, height: '80px'}}
          />
          <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            {editingId ? 'Update Client' : 'Add Client'}
          </button>
        </form>
      )}

      {loading && <p>Loading clients...</p>}

      {!loading && clients.length === 0 && <p>No clients yet. Add one to get started.</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {clients.map(c => (
          <li key={c.id} style={clientStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 5px 0' }}>{c.name}</h4>
                <p style={{ margin: '0 0 3px 0', color: '#666', fontSize: '14px' }}>{c.company}</p>
                <p style={{ margin: '0 0 3px 0', color: '#666', fontSize: '14px' }}>Email: {c.email}</p>
                {c.phone && <p style={{ margin: '0 0 3px 0', color: '#666', fontSize: '14px' }}>Phone: {c.phone}</p>}
                {c.address && <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>Address: {c.address}</p>}
              </div>
              <div style={{ display: 'flex', gap: '5px', marginLeft: '10px' }}>
                <button 
                  onClick={() => handleEdit(c)}
                  style={{ padding: '6px 12px', backgroundColor: '#ff9800', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Edit
                </button>
                <button 
                  onClick={() => handleDelete(c.id)}
                  style={{ padding: '6px 12px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

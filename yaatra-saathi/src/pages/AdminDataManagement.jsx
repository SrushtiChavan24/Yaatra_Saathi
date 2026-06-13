import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './AdminDashboard.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const TYPE_CONFIG = {
  flights: {
    label: 'Flights',
    fields: ['airline', 'flightNumber', 'from', 'to', 'departureTime', 'arrivalTime', 'duration', 'price']
  },
  hotels: {
    label: 'Hotels',
    fields: ['name', 'city', 'location', 'price', 'rating']
  },
  trains: {
    label: 'Trains',
    fields: ['trainName', 'trainNumber', 'from', 'to', 'departureTime', 'arrivalTime', 'duration', 'price']
  },
  buses: {
    label: 'Buses',
    fields: ['operator', 'from', 'to', 'departureTime', 'arrivalTime', 'duration', 'price', 'type']
  },
  destinations: {
    label: 'Destinations',
    fields: ['name', 'location', 'duration', 'price', 'includes', 'description']
  }
};

const AdminDataManagement = () => {
  const { user } = useAuth();
  const [activeType, setActiveType] = useState('flights');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});

  const config = TYPE_CONFIG[activeType];

  useEffect(() => {
    if (user?.isAdmin) {
      fetchItems();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeType, search, user]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `${API_BASE_URL}/api/admin/data/${activeType}?search=${encodeURIComponent(search)}`,
        {
          headers: {
            'user-id': user?._id
          }
        }
      );
      const data = await res.json();
      if (data.success) {
        setItems(data.items || []);
      } else {
        console.error('Fetch items failed:', data.message);
      }
    } catch (error) {
      console.error('Fetch items error:', error);
      alert('Failed to load data for admin management.');
    } finally {
      setLoading(false);
    }
  };

  const startCreate = () => {
    setEditingItem(null);
    setFormData({});
  };

  const startEdit = (item) => {
    setEditingItem(item);
    // For includes (array) store as comma separated string for the form
    if (activeType === 'destinations' && Array.isArray(item.includes)) {
      setFormData({ ...item, includes: item.includes.join(', ') });
    } else {
      setFormData(item);
    }
  };

  const onChangeField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const method = editingItem ? 'PUT' : 'POST';
      const url = editingItem
        ? `${API_BASE_URL}/api/admin/data/${activeType}/${editingItem._id}`
        : `${API_BASE_URL}/api/admin/data/${activeType}`;

      const payload = { ...formData };

      // Normalise numeric fields
      if (payload.price != null) payload.price = Number(payload.price);
      if (payload.rating != null) payload.rating = Number(payload.rating);

      // includes string -> array
      if (activeType === 'destinations' && typeof payload.includes === 'string') {
        payload.includes = payload.includes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'user-id': user?._id
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || 'Error saving item');
      }
      setEditingItem(null);
      setFormData({});
      fetchItems();
    } catch (error) {
      console.error('Save item error:', error);
      alert(error.message || 'Failed to save item');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/admin/data/${activeType}/${item._id}`,
        {
          method: 'DELETE',
          headers: {
            'user-id': user?._id
          }
        }
      );
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || 'Error deleting item');
      }
      fetchItems();
    } catch (error) {
      console.error('Delete item error:', error);
      alert(error.message || 'Failed to delete item');
    }
  };

  if (!user || !user.isAdmin) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🔒</div>
        <h3>Admin access required</h3>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-nav-tabs" style={{ marginBottom: 20 }}>
        {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
          <button
            key={key}
            className={`admin-nav-tab ${activeType === key ? 'active' : ''}`}
            onClick={() => {
              setActiveType(key);
              setEditingItem(null);
              setFormData({});
            }}
          >
            {cfg.label}
          </button>
        ))}
      </div>

      <div style={{ marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder={`Search ${config.label.toLowerCase()}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: '12px',
            border: '1px solid #cbd5e1',
            borderRadius: 8,
            flex: 1,
            minWidth: 220
          }}
        />
        <button className="action-btn primary" onClick={startCreate}>
          + Add {config.label.slice(0, -1)}
        </button>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner" />
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                {config.fields.map((field) => (
                  <th key={field}>{field}</th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={config.fields.length + 2} style={{ textAlign: 'center', padding: 40 }}>
                    No records found
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id}>
                    <td>{item._id.slice(-6)}</td>
                    {config.fields.map((field) => (
                      <td key={field}>
                        {field === 'includes' && Array.isArray(item.includes)
                          ? item.includes.join(', ')
                          : item[field] != null
                          ? String(item[field])
                          : '-'}
                      </td>
                    ))}
                    <td>
                      <button
                        className="action-btn secondary"
                        onClick={() => startEdit(item)}
                      >
                        Edit
                      </button>
                      <button
                        className="action-btn danger"
                        onClick={() => handleDelete(item)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ marginTop: 30 }}>
        <h3 style={{ marginBottom: 10 }}>
          {editingItem ? `Edit ${config.label.slice(0, -1)}` : `Create ${config.label.slice(0, -1)}`}
        </h3>

        <form className="admin-form" onSubmit={handleSubmit}>
          {config.fields.map((field) => (
            <div className="form-group" key={field}>
              <label>{field}</label>
              <input
                type={field === 'price' || field === 'rating' ? 'number' : 'text'}
                value={formData[field] || ''}
                onChange={(e) => onChangeField(field, e.target.value)}
                required={['airline', 'name', 'from', 'to'].includes(field)}
              />
            </div>
          ))}
          <div className="form-actions">
            <button type="submit" className="action-btn primary">
              {editingItem ? 'Save Changes' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminDataManagement;



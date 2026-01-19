import React, { useState, useEffect } from 'react';
import AdminHeader from '../../components/Admin/AdminHeader';
import adminService from '../../services/adminService';
import { Plus, Search, Filter, Edit, Trash2, MapPin, Monitor, X } from 'lucide-react';

const ManageCinemas = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingCinema, setEditingCinema] = useState(null);
    const [cinemas, setCinemas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cities, setCities] = useState([]);

    const initialFormState = {
        name: '',
        location: '', // Maps to address
        city_id: '',
        status: 'Active' // Maps to is_active
    };

    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        fetchCinemas();
        fetchCities();
    }, []);

    const fetchCities = async () => {
        try {
            const res = await adminService.getMetadata();
            if (res.data.success) {
                setCities(res.data.data.cities);
            }
        } catch (error) {
            console.error("Error fetching cities", error);
        }
    };

    const fetchCinemas = async () => {
        setLoading(true);
        try {
            const response = await adminService.getList('theaters');
            if (response.data.success) {
                // Handle pagination if response.data.data is structure { data: [], ... }
                setCinemas(response.data.data.data || response.data.data);
            }
        } catch (error) {
            console.error("Error fetching cinemas:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingCinema(null);
        setFormData(initialFormState);
        setShowModal(true);
    };

    const handleEdit = (cinema) => {
        setEditingCinema(cinema);
        setFormData({
            name: cinema.name,
            location: cinema.address,
            city_id: cinema.city_id || '',
            status: cinema.is_active ? 'Active' : 'Inactive'
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this cinema?')) {
            try {
                await adminService.deleteResource('theaters', id);
                fetchCinemas();
            } catch (error) {
                console.error("Error deleting cinema:", error);
                alert("Failed to delete cinema. Ensure it has no showtimes.");
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            name: formData.name,
            address: formData.location,
            city_id: formData.city_id,
            is_active: formData.status === 'Active'
        };

        try {
            if (editingCinema) {
                await adminService.updateResource('theaters', editingCinema.theater_id, payload);
            } else {
                await adminService.createResource('theaters', payload);
            }
            fetchCinemas();
            setShowModal(false);
        } catch (error) {
            console.error("Error saving cinema:", error);
            alert("Failed to save cinema. Check console for details.");
        }
    };

    return (
        <>
            <AdminHeader title="Manage Cinemas" />
            <div className="admin-content">
                <div className="admin-page-header">
                    <h2 className="admin-page-title">Cinema List</h2>
                    <button className="btn-primary" onClick={handleAdd}>
                        <Plus size={18} />
                        Add New Cinema
                    </button>
                </div>

                <div className="admin-card" style={{ padding: '0', overflow: 'hidden' }}>
                    {/* Toolbar */}
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--admin-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                        <div style={{ position: 'relative', maxWidth: '300px', width: '100%' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--admin-text-secondary)' }} />
                            <input
                                type="text"
                                placeholder="Search cinemas..."
                                style={{
                                    padding: '10px 10px 10px 40px',
                                    borderRadius: '8px',
                                    border: '1px solid var(--admin-border)',
                                    width: '100%',
                                    outline: 'none',
                                    fontSize: '0.95rem',
                                    background: 'var(--admin-bg)',
                                    color: 'var(--admin-text-main)'
                                }}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="admin-table-container" style={{ border: 'none', borderRadius: '0' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th style={{ width: '60px' }}>ID</th>
                                    <th>Cinema Name</th>
                                    <th>Location</th>
                                    <th>Total Halls</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>Loading...</td></tr>
                                ) : cinemas.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())).map((item) => (
                                    <tr key={item.theater_id}>
                                        <td style={{ color: 'var(--admin-text-secondary)' }}>#{item.theater_id}</td>
                                        <td>
                                            <span style={{ fontWeight: '500' }}>{item.name}</span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--admin-text-secondary)' }}>
                                                <MapPin size={14} />
                                                {item.address}
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <Monitor size={14} />
                                                {item.rooms_count || 0} Halls
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${item.is_active ? 'status-active' : 'status-inactive'}`}>
                                                {item.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                <button className="action-btn edit" title="Edit" onClick={() => handleEdit(item)}>
                                                    <Edit size={18} />
                                                </button>
                                                <button className="action-btn delete" title="Delete" onClick={() => handleDelete(item.theater_id)}>
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Modal */}
                {showModal && (
                    <div className="admin-modal-overlay" onClick={(e) => {
                        if (e.target === e.currentTarget) setShowModal(false);
                    }}>
                        <div className="admin-modal">
                            <div className="modal-header">
                                <h3 className="modal-title">{editingCinema ? 'Edit Cinema' : 'Add New Cinema'}</h3>
                                <button className="modal-close" onClick={() => setShowModal(false)}>
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label className="form-label">Cinema Name</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">City</label>
                                        <select
                                            className="form-control"
                                            value={formData.city_id}
                                            onChange={(e) => setFormData({ ...formData, city_id: e.target.value })}
                                            required
                                        >
                                            <option value="">Select City</option>
                                            {cities.map(city => (
                                                <option key={city.city_id} value={city.city_id}>{city.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Address</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Status</label>
                                        <select
                                            className="form-control"
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        >
                                            <option value="Active">Active</option>
                                            <option value="Inactive">Inactive</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn-primary">Save Changes</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default ManageCinemas;

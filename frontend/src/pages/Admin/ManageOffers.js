import React, { useState } from 'react';
import AdminHeader from '../../components/Admin/AdminHeader';
import { Plus, Search, Filter, Tag, Calendar, Edit, Trash2, X } from 'lucide-react';
import adminService from '../../services/adminService';

const ManageOffers = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingOffer, setEditingOffer] = useState(null);

    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);

    const initialFormState = {
        description: '', // Title/Description
        code: '',
        discount_type: 'percentage', // percentage | fixed_amount
        discount_value: '',
        valid_from: '', // start_date
        valid_to: '', // end_date
        is_active: 1, // Status (boolean in DB)
        max_uses: ''
    };

    const [formData, setFormData] = useState(initialFormState);

    React.useEffect(() => {
        fetchOffers();
    }, []);

    const fetchOffers = async () => {
        try {
            const response = await adminService.getList('promotions');
            if (response.data.success) {
                setOffers(response.data.data);
            }
        } catch (error) {
            console.error("Error fetching promotions:", error);
        } finally {
            setLoading(false);
        }
    };

    // Handlers
    const handleAdd = () => {
        setEditingOffer(null);
        setFormData(initialFormState);
        setShowModal(true);
    };

    const handleEdit = (offer) => {
        setEditingOffer(offer);
        setFormData({
            description: offer.description,
            code: offer.code,
            discount_type: offer.discount_type,
            discount_value: offer.discount_value,
            valid_from: offer.valid_from ? offer.valid_from.substring(0, 10) : '',
            valid_to: offer.valid_to ? offer.valid_to.substring(0, 10) : '',
            is_active: offer.is_active ? 1 : 0,
            max_uses: offer.max_uses
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await adminService.deleteResource('promotions', id);
                fetchOffers();
            } catch (error) {
                console.error("Error deleting promotion:", error);
                alert("Failed to delete promotion");
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingOffer) {
                // Update existing
                await adminService.updateResource('promotions', editingOffer.id, formData);
            } else {
                // Add new
                await adminService.createResource('promotions', formData);
            }
            fetchOffers();
            setShowModal(false);
        } catch (error) {
            console.error("Error saving promotion:", error);
            alert("Failed to save promotion. Check inputs.");
        }
    };

    return (
        <>
            <AdminHeader title="Offers & Events" />
            <div className="admin-content">
                <div className="admin-page-header">
                    <h2 className="admin-page-title">Offers & Events List</h2>
                    <button className="btn-primary" onClick={handleAdd}>
                        <Plus size={18} />
                        Add New Item
                    </button>
                </div>

                <div className="admin-card" style={{ padding: '0', overflow: 'hidden' }}>
                    {/* Toolbar */}
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--admin-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                        <div style={{ position: 'relative', maxWidth: '300px', width: '100%' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--admin-text-secondary)' }} />
                            <input
                                type="text"
                                placeholder="Search offers..."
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
                                    <th>Description</th>
                                    <th>Type</th>
                                    <th>Code</th>
                                    <th>Discount</th>
                                    <th>Valid To</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="8" style={{ textAlign: 'center', padding: '20px' }}>Loading...</td></tr>
                                ) : offers.filter(item => (item.description || '').toLowerCase().includes(searchTerm.toLowerCase())).map((item) => (
                                    <tr key={item.id}>
                                        <td style={{ color: 'var(--admin-text-secondary)' }}>#{item.id}</td>
                                        <td>
                                            <span style={{ fontWeight: '500' }}>{item.description}</span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <Tag size={14} color="var(--admin-primary)" />
                                                <span style={{ fontSize: '0.9rem' }}>{item.discount_type}</span>
                                            </div>
                                        </td>
                                        <td>
                                            {item.code ? (
                                                <code style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace' }}>{item.code}</code>
                                            ) : (
                                                <span style={{ color: 'var(--admin-text-secondary)' }}>-</span>
                                            )}
                                        </td>
                                        <td style={{ color: 'var(--admin-success)', fontWeight: '500' }}>
                                            {item.discount_type === 'percentage' ? `${item.discount_value}%` : `${parseInt(item.discount_value).toLocaleString()} VND`}
                                        </td>
                                        <td>{item.valid_to ? new Date(item.valid_to).toLocaleDateString() : 'N/A'}</td>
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
                                                <button className="action-btn delete" title="Delete" onClick={() => handleDelete(item.id)}>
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
                        <div className="admin-modal" style={{ maxWidth: '650px' }}>
                            <div className="modal-header">
                                <h3 className="modal-title">{editingOffer ? 'Edit Offer' : 'Add New Offer'}</h3>
                                <button className="modal-close" onClick={() => setShowModal(false)}>
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label className="form-label">Description (Title)</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                        <div className="form-group">
                                            <label className="form-label">Discount Type</label>
                                            <select
                                                className="form-control"
                                                value={formData.discount_type}
                                                onChange={(e) => setFormData({ ...formData, discount_type: e.target.value })}
                                            >
                                                <option value="percentage">Percentage (%)</option>
                                                <option value="fixed_amount">Fixed Amount ($)</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Discount Value</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                value={formData.discount_value}
                                                onChange={(e) => setFormData({ ...formData, discount_value: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Code (Optional)</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.code}
                                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                            placeholder="Leave empty for auto-generated or events"
                                        />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                        <div className="form-group">
                                            <label className="form-label">Valid From</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={formData.valid_from}
                                                onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Valid To</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={formData.valid_to}
                                                onChange={(e) => setFormData({ ...formData, valid_to: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Status</label>
                                        <select
                                            className="form-control"
                                            value={formData.is_active}
                                            onChange={(e) => setFormData({ ...formData, is_active: parseInt(e.target.value) })}
                                        >
                                            <option value={1}>Active</option>
                                            <option value={0}>Inactive</option>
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

export default ManageOffers;

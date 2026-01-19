import React, { useState, useEffect } from 'react';
import AdminHeader from '../../components/Admin/AdminHeader';
import { Plus, Search, Edit, Trash2, Monitor, X, Grid } from 'lucide-react';
import adminService from '../../services/adminService';

const ManageRooms = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);
    const [previewGrid, setPreviewGrid] = useState(null);

    const [rooms, setRooms] = useState([]);
    const [theaters, setTheaters] = useState([]);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        theater_id: '',
        name: '',
        screen_type: 'standard',
        row_count: 10,
        col_count: 12
    });

    useEffect(() => {
        fetchRooms();
        fetchTheaters();
    }, []);

    const fetchRooms = async () => {
        setLoading(true);
        try {
            const data = await adminService.getResources('rooms');
            if (data.data) {
                setRooms(data.data.data || data.data); // Handle pagination or flat list
            }
        } catch (error) {
            console.error("Error fetching rooms", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTheaters = async () => {
        try {
            const res = await adminService.getList('theaters');
            if (res.data.success) {
                setTheaters(res.data.data.data || res.data.data);
            }
        } catch (error) {
            console.error("Error fetching theaters", error);
        }
    };

    const handleAdd = () => {
        setEditingRoom(null);
        setFormData({ theater_id: theaters[0]?.theater_id || '', name: '', screen_type: 'standard', row_count: 10, col_count: 12 });
        setShowModal(true);
        updatePreview(10, 12);
    };

    const handleEdit = (room) => {
        setEditingRoom(room);
        setFormData({
            theater_id: room.theater_id,
            name: room.name,
            screen_type: room.screen_type,
            row_count: room.row_count,
            col_count: room.col_count // Note: Backend needs to return this. If not, we might need to infer or fetch details.
        });
        setShowModal(true);
        updatePreview(room.row_count, room.col_count);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this room?')) {
            try {
                await adminService.deleteResource('rooms', id);
                fetchRooms();
            } catch (error) {
                alert('Msg: ' + (error.response?.data?.message || 'Failed to delete'));
            }
        }
    };

    const updatePreview = (rows, cols) => {
        const grid = [];
        const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        for (let i = 0; i < Math.min(rows, 26); i++) {
            grid.push({
                label: rowLabels[i],
                seats: Array.from({ length: cols }, (_, j) => j + 1)
            });
        }
        setPreviewGrid(grid);
    };

    const handleFormChange = (field, value) => {
        const newData = { ...formData, [field]: value };
        setFormData(newData);
        if (field === 'row_count' || field === 'col_count') {
            updatePreview(
                field === 'row_count' ? parseInt(value) : formData.row_count,
                field === 'col_count' ? parseInt(value) : formData.col_count
            );
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingRoom) {
                // Update logic - NOTE: Changing dimensions might be restricted
                await adminService.updateResource('rooms', editingRoom.room_id, formData);
            } else {
                await adminService.createResource('rooms', formData);
            }
            setShowModal(false);
            fetchRooms();
        } catch (error) {
            alert('Error: ' + (error.response?.data?.message || error.message));
        }
    };

    return (
        <>
            <AdminHeader title="Manage Rooms" />
            <div className="admin-content">
                <div className="admin-page-header">
                    <h2 className="admin-page-title">Room List</h2>
                    <button className="btn-primary" onClick={handleAdd}>
                        <Plus size={18} />
                        Add New Room
                    </button>
                </div>

                <div className="admin-card" style={{ padding: '0', overflow: 'hidden' }}>
                    {/* Toolbar */}
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--admin-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                        <div style={{ position: 'relative', maxWidth: '300px', width: '100%' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--admin-text-secondary)' }} />
                            <input
                                type="text"
                                placeholder="Search rooms..."
                                className="search-input"
                                style={{
                                    padding: '10px 10px 10px 40px',
                                    borderRadius: '8px',
                                    border: '1px solid var(--admin-border)',
                                    width: '100%',
                                    outline: 'none'
                                }}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="admin-table-container">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Room Name</th>
                                    <th>Theater</th>
                                    <th>Capacity</th>
                                    <th>Screen Type</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rooms.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase())).map((item) => (
                                    <tr key={item.room_id || item.id}>
                                        <td style={{ color: 'var(--admin-text-secondary)' }}>#{item.room_id}</td>
                                        <td><span style={{ fontWeight: '500' }}>{item.name}</span></td>
                                        <td>{item.theater ? item.theater.name : '-'}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <Grid size={14} />
                                                {item.total_seats} Seats ({item.row_count}x{item.col_count})
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`status-badge status-active`}>
                                                {item.screen_type}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                <button className="action-btn delete" title="Delete" onClick={() => handleDelete(item.room_id)}>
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
                        <div className="admin-modal" style={{ maxWidth: '800px' }}>
                            <div className="modal-header">
                                <h3 className="modal-title">{editingRoom ? 'Edit Room' : 'Add New Room'}</h3>
                                <button className="modal-close" onClick={() => setShowModal(false)}>
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body" style={{ display: 'flex', gap: '2rem' }}>
                                    <div style={{ flex: 1 }}>
                                        <div className="form-group">
                                            <label className="form-label">Theater</label>
                                            <select
                                                className="form-control"
                                                value={formData.theater_id}
                                                onChange={(e) => handleFormChange('theater_id', e.target.value)}
                                                required
                                            >
                                                <option value="">Select Theater</option>
                                                {theaters.map(t => (
                                                    <option key={t.theater_id} value={t.theater_id}>{t.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Room Name</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.name}
                                                onChange={(e) => handleFormChange('name', e.target.value)}
                                                placeholder="e.g. Cinema 01"
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Screen Type</label>
                                            <select
                                                className="form-control"
                                                value={formData.screen_type}
                                                onChange={(e) => handleFormChange('screen_type', e.target.value)}
                                            >
                                                <option value="standard">Standard</option>
                                                <option value="vip">VIP</option>
                                                <option value="imax">IMAX</option>
                                                <option value="4dx">4DX</option>
                                            </select>
                                        </div>
                                        <div className="form-row" style={{ display: 'flex', gap: '10px' }}>
                                            <div className="form-group" style={{ flex: 1 }}>
                                                <label className="form-label">Rows</label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    value={formData.row_count}
                                                    onChange={(e) => handleFormChange('row_count', e.target.value)}
                                                    min="1" max="26"
                                                    required
                                                />
                                            </div>
                                            <div className="form-group" style={{ flex: 1 }}>
                                                <label className="form-label">Columns</label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    value={formData.col_count}
                                                    onChange={(e) => handleFormChange('col_count', e.target.value)}
                                                    min="1" max="50"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Preview Section */}
                                    <div style={{ flex: 1, borderLeft: '1px solid #eee', paddingLeft: '1rem' }}>
                                        <label className="form-label">Seat Layout Preview</label>
                                        <div style={{
                                            marginTop: '10px',
                                            maxHeight: '300px',
                                            overflow: 'auto',
                                            background: '#f8f9fa',
                                            padding: '10px',
                                            borderRadius: '8px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '4px'
                                        }}>
                                            {previewGrid && previewGrid.map((row, idx) => (
                                                <div key={idx} style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                                                    <span style={{ fontSize: '10px', width: '15px', display: 'inline-block' }}>{row.label}</span>
                                                    {row.seats.map(num => (
                                                        <div key={num} style={{
                                                            width: '16px',
                                                            height: '16px',
                                                            background: '#ccc',
                                                            borderRadius: '2px',
                                                            fontSize: '0'
                                                        }}></div>
                                                    ))}
                                                </div>
                                            ))}
                                        </div>
                                        <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
                                            Total Seats: {formData.row_count * formData.col_count}
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn-primary">Save & Generate Seats</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default ManageRooms;

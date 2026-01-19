import React, { useState, useEffect } from 'react';
import AdminHeader from '../../components/Admin/AdminHeader';
import adminService from '../../services/adminService';
import { Search, Filter, Eye, Calendar, Clock, MapPin, X } from 'lucide-react';

const ManageBookings = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState(null);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const response = await adminService.getList('bookings');
            if (response.data.success) {
                setBookings(response.data.data.data || response.data.data);
            }
        } catch (error) {
            console.error("Error fetching bookings:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        if (window.confirm(`Are you sure you want to change status to ${newStatus}?`)) {
            try {
                const res = await adminService.updateResource('bookings', id, { status: newStatus });
                if (res.data.success) {
                    setSelectedBooking(res.data.data);
                    fetchBookings();
                }
            } catch (error) {
                console.error("Error updating booking status:", error);
                alert("Failed to update status");
            }
        }
    };

    const handleView = async (id) => {
        try {
            const res = await adminService.getResource('bookings', id);
            if (res.data.success) {
                setSelectedBooking(res.data.data);
            }
        } catch (error) {
            console.error("Error fetching booking details:", error);
        }
    };

    return (
        <>
            <AdminHeader title="Manage Bookings" />
            <div className="admin-content">
                <div className="admin-page-header">
                    <h2 className="admin-page-title">Booking List</h2>
                </div>

                <div className="admin-card" style={{ padding: '0', overflow: 'hidden' }}>
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--admin-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ position: 'relative', maxWidth: '300px', width: '100%' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--admin-text-secondary)' }} />
                            <input
                                type="text"
                                placeholder="Search booking code..."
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

                    <div className="admin-table-container">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Booking Code</th>
                                    <th>User</th>
                                    <th>Movie</th>
                                    <th>Showtime</th>
                                    <th>Total Price</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>Loading...</td></tr>
                                ) : bookings.filter(b =>
                                    b.booking_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    (b.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
                                ).map((item) => (
                                    <tr key={item.booking_id}>
                                        <td style={{ fontWeight: '600', color: 'var(--admin-primary)' }}>{item.booking_code}</td>
                                        <td>{item.user?.name || 'Unknown'}</td>
                                        <td>{item.showtime?.movie?.title || 'Unknown Movie'}</td>
                                        <td>
                                            <div style={{ fontSize: '0.9rem' }}>
                                                <div>{item.showtime?.start_time ? new Date(item.showtime.start_time).toLocaleDateString() : ''}</div>
                                                <div style={{ color: 'var(--admin-text-secondary)' }}>{item.showtime?.start_time ? new Date(item.showtime.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</div>
                                            </div>
                                        </td>
                                        <td style={{ fontWeight: '600' }}>{parseInt(item.total_price).toLocaleString()} VND</td>
                                        <td>
                                            <span className={`status-badge ${item.status === 'confirmed' ? 'status-active' :
                                                item.status === 'cancelled' ? 'status-inactive' : 'status-inactive'
                                                }`} style={item.status === 'pending' ? { background: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24' } : {}}>
                                                {item.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td>
                                            <button className="action-btn" onClick={() => handleView(item.booking_id)}>
                                                <Eye size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Detail Modal */}
                {selectedBooking && (
                    <div className="admin-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedBooking(null); }}>
                        <div className="admin-modal" style={{ maxWidth: '600px' }}>
                            <div className="modal-header">
                                <h3 className="modal-title">Booking Details: {selectedBooking.booking_code}</h3>
                                <button className="modal-close" onClick={() => setSelectedBooking(null)}><X size={24} /></button>
                            </div>
                            <div className="modal-body">
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    <div>
                                        <label style={{ color: 'var(--admin-text-secondary)', fontSize: '0.85rem' }}>Customer</label>
                                        <div style={{ fontWeight: '500' }}>{selectedBooking.user?.name}</div>
                                        <div style={{ fontSize: '0.9rem' }}>{selectedBooking.user?.email}</div>
                                    </div>
                                    <div>
                                        <label style={{ color: 'var(--admin-text-secondary)', fontSize: '0.85rem' }}>Status</label>
                                        <div style={{ fontWeight: '600', textTransform: 'uppercase' }}>{selectedBooking.status}</div>
                                    </div>
                                    <div>
                                        <label style={{ color: 'var(--admin-text-secondary)', fontSize: '0.85rem' }}>Movie</label>
                                        <div style={{ fontWeight: '500' }}>{selectedBooking.showtime?.movie?.title}</div>
                                    </div>
                                    <div>
                                        <label style={{ color: 'var(--admin-text-secondary)', fontSize: '0.85rem' }}>Theater</label>
                                        <div>{selectedBooking.showtime?.room?.theater?.name}</div>
                                        <div style={{ fontSize: '0.9rem' }}>Room: {selectedBooking.showtime?.room?.name}</div>
                                    </div>
                                </div>
                                <div style={{ marginTop: '20px' }}>
                                    <label style={{ color: 'var(--admin-text-secondary)', fontSize: '0.85rem' }}>Seats</label>
                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                                        {selectedBooking.seats?.map(seat => (
                                            <span key={seat.seat_id} style={{ background: 'var(--admin-border)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.9rem' }}>
                                                {seat.row}{seat.number}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>Total Amount</span>
                                    <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--admin-primary)' }}>
                                        {parseInt(selectedBooking.total_price).toLocaleString()} VND
                                    </span>
                                </div>

                                {selectedBooking.status === 'pending' && (
                                    <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
                                        <button
                                            className="btn-primary"
                                            style={{ flex: 1, background: '#10b981' }}
                                            onClick={() => handleStatusUpdate(selectedBooking.booking_id, 'confirmed')}
                                        >
                                            Confirm Payment
                                        </button>
                                        <button
                                            className="btn-secondary"
                                            style={{ flex: 1, color: '#ef4444' }}
                                            onClick={() => handleStatusUpdate(selectedBooking.booking_id, 'cancelled')}
                                        >
                                            Cancel Booking
                                        </button>
                                    </div>
                                )}
                                {selectedBooking.status === 'confirmed' && (
                                    <div style={{ marginTop: '24px' }}>
                                        <button
                                            className="btn-secondary"
                                            style={{ width: '100%', color: '#ef4444' }}
                                            onClick={() => handleStatusUpdate(selectedBooking.booking_id, 'cancelled')}
                                        >
                                            Cancel Booking
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div >
        </>
    );
};

export default ManageBookings;

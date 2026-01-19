import React, { useState, useEffect } from 'react';
import AdminHeader from '../../components/Admin/AdminHeader';
import adminService from '../../services/adminService';
import { Search, Filter, Check, X, Trash2, MessageSquare, Star } from 'lucide-react';

const ManageReviews = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0, rejected: 0 });

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        setLoading(true);
        try {
            const response = await adminService.getList('reviews');
            if (response.data.success) {
                setReviews(response.data.data.data || response.data.data);
                if (response.data.stats) setStats(response.data.stats);
            }
        } catch (error) {
            console.error("Error fetching reviews:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await adminService.approveReview(id);
            // Optimistic update
            setReviews(reviews.map(r => r.review_id === id ? { ...r, status: 'approved' } : r));
        } catch (error) {
            console.error("Error approving review:", error);
            alert("Failed to approve review");
        }
    };

    const handleReject = async (id) => {
        try {
            await adminService.rejectReview(id);
            setReviews(reviews.map(r => r.review_id === id ? { ...r, status: 'rejected' } : r));
        } catch (error) {
            console.error("Error rejecting review:", error);
            alert("Failed to reject review");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this review?')) {
            try {
                await adminService.deleteResource('reviews', id);
                setReviews(reviews.filter(r => r.review_id !== id));
            } catch (error) {
                console.error("Error deleting review:", error);
                alert("Failed to delete review");
            }
        }
    };

    return (
        <>
            <AdminHeader title="Manage Reviews" />
            <div className="admin-content">
                <div className="admin-page-header">
                    <h2 className="admin-page-title">User Reviews</h2>
                </div>

                <div className="admin-card" style={{ padding: '0', overflow: 'hidden' }}>
                    {/* Toolbar */}
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--admin-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                        <div style={{ position: 'relative', maxWidth: '300px', width: '100%' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--admin-text-secondary)' }} />
                            <input
                                type="text"
                                placeholder="Search reviews..."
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
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <span style={{ fontSize: '0.9rem', color: 'var(--admin-text-secondary)', alignSelf: 'center' }}>
                                Total: {stats.total} | Pending: {stats.pending} | Approved: {stats.approved}
                            </span>
                        </div>
                    </div>

                    <div className="admin-table-container" style={{ border: 'none', borderRadius: '0' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th style={{ width: '60px' }}>ID</th>
                                    <th>User & Movie</th>
                                    <th>Review</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>Loading...</td></tr>
                                ) : reviews.filter(r =>
                                    (r.movie?.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    (r.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
                                ).map((item) => (
                                    <tr key={item.review_id}>
                                        <td style={{ color: 'var(--admin-text-secondary)' }}>#{item.review_id}</td>
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                <span style={{ fontWeight: '500' }}>{item.user?.name || 'Unknown User'}</span>
                                                <span style={{ fontSize: '0.875rem', color: 'var(--admin-text-secondary)' }}>{item.movie?.title || 'Unknown Movie'}</span>
                                            </div>
                                        </td>
                                        <td style={{ maxWidth: '400px' }}>
                                            <div style={{ marginBottom: '4px', display: 'flex', gap: '2px' }}>
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} size={12} fill={i < item.rating ? "#eab308" : "none"} color={i < item.rating ? "#eab308" : "#444"} />
                                                ))}
                                            </div>
                                            <p style={{ fontSize: '0.95rem', color: 'var(--admin-text-main)', margin: 0 }}>{item.comment}</p>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--admin-text-secondary)', display: 'block', marginTop: '4px' }}>
                                                {item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${item.status === 'approved' ? 'status-active' :
                                                    item.status === 'rejected' ? 'status-inactive' : 'status-inactive'
                                                }`} style={
                                                    item.status === 'pending' ? { background: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24' } :
                                                        item.status === 'rejected' ? { background: 'rgba(239, 68, 68, 0.2)', color: '#f87171' } : {}
                                                }>
                                                {item.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1) : 'Unknown'}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                {item.status === 'pending' && (
                                                    <>
                                                        <button className="action-btn" title="Approve" onClick={() => handleApprove(item.review_id)} style={{ color: 'var(--admin-success)' }}>
                                                            <Check size={18} />
                                                        </button>
                                                        <button className="action-btn" title="Reject" onClick={() => handleReject(item.review_id)} style={{ color: 'var(--admin-danger)' }}>
                                                            <X size={18} />
                                                        </button>
                                                    </>
                                                )}
                                                <button className="action-btn delete" title="Delete" onClick={() => handleDelete(item.review_id)}>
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
            </div>
        </>
    );
};

export default ManageReviews;

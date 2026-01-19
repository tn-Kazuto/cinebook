import React, { useState, useEffect } from 'react';
import AdminHeader from '../../components/Admin/AdminHeader';
import adminService from '../../services/adminService';
import { Plus, Search, Filter, Edit, Trash2, Calendar, Clock, MapPin, X } from 'lucide-react';

const ManageShowtimes = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingShowtime, setEditingShowtime] = useState(null);

    const [showtimes, setShowtimes] = useState([]);
    const [movies, setMovies] = useState([]);
    const [theaters, setTheaters] = useState([]);
    const [allRooms, setAllRooms] = useState([]);
    const [filteredRooms, setFilteredRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [endTime, setEndTime] = useState('');

    const initialFormState = {
        movie_id: '',
        theater_id: '',
        room_id: '',
        show_date: '',
        show_time: '',
        base_price: ''
    };

    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const [showtimesRes, moviesRes, theatersRes, roomsRes] = await Promise.all([
                adminService.getList('showtimes'),
                adminService.getList('movies'),
                adminService.getList('theaters'),
                adminService.getList('rooms')
            ]);

            if (showtimesRes.data.success) setShowtimes(showtimesRes.data.data.data || showtimesRes.data.data);
            if (moviesRes.data.success) setMovies(moviesRes.data.data.data || moviesRes.data.data);
            if (theatersRes.data.success) setTheaters(theatersRes.data.data.data || theatersRes.data.data);
            if (roomsRes.data.success) setAllRooms(roomsRes.data.data.data || roomsRes.data.data);

        } catch (error) {
            console.error("Error fetching initial data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleTheaterChange = (theaterId) => {
        setFormData(prev => ({ ...prev, theater_id: theaterId, room_id: '' }));
        const filtered = allRooms.filter(r => String(r.theater_id) === String(theaterId));
        setFilteredRooms(filtered);
    };

    useEffect(() => {
        if (formData.movie_id && formData.show_time) {
            const movie = movies.find(m => String(m.movie_id) === String(formData.movie_id));
            if (movie && movie.duration) {
                const [hours, minutes] = formData.show_time.split(':').map(Number);
                const totalMinutes = hours * 60 + minutes + parseInt(movie.duration) + 15; // 15 mins cleaning
                const endH = Math.floor(totalMinutes / 60) % 24;
                const endM = totalMinutes % 60;
                setEndTime(`${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`);
            } else {
                setEndTime('');
            }
        } else {
            setEndTime('');
        }
    }, [formData.movie_id, formData.show_time, movies]);

    const handleAdd = () => {
        setEditingShowtime(null);
        setFormData(initialFormState);
        setFilteredRooms([]);
        setShowModal(true);
    };

    const handleEdit = (showtime) => {
        setEditingShowtime(showtime);

        // Extract date and time from start_time (ISO string)
        const dateObj = new Date(showtime.start_time);
        const date = showtime.start_time ? showtime.start_time.substring(0, 10) : '';
        const time = showtime.start_time ? showtime.start_time.substring(11, 16) : '';

        const theaterId = showtime.room ? showtime.room.theater_id : '';
        const filtered = allRooms.filter(r => String(r.theater_id) === String(theaterId));
        setFilteredRooms(filtered);

        setFormData({
            movie_id: showtime.movie_id,
            theater_id: theaterId,
            room_id: showtime.room_id,
            show_date: date,
            show_time: time,
            base_price: showtime.base_price
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this showtime?')) {
            try {
                await adminService.deleteResource('showtimes', id);
                // Refresh list
                const res = await adminService.getList('showtimes');
                if (res.data.success) setShowtimes(res.data.data.data || res.data.data);
            } catch (error) {
                console.error("Error deleting showtime:", error);
                alert("Failed to delete showtime (possibly related bookings?)");
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...formData };
            if (editingShowtime) {
                await adminService.updateResource('showtimes', editingShowtime.showtime_id, payload);
            } else {
                await adminService.createResource('showtimes', payload);
            }
            setShowModal(false);
            // Refresh list
            const res = await adminService.getList('showtimes');
            if (res.data.success) setShowtimes(res.data.data.data || res.data.data);
        } catch (error) {
            console.error("Error saving showtime:", error);
            alert("Failed to save showtime: " + (error.response?.data?.message || error.message));
        }
    };

    // Helper to get names
    const getMovieName = (id) => movies.find(m => m.movie_id === id)?.title || 'Unknown Movie';
    const getTheaterName = (id) => theaters.find(t => t.theater_id === id)?.name || 'Unknown Theater';
    const getRoomName = (id) => allRooms.find(r => r.room_id === id)?.name || 'Unknown Room';

    return (
        <>
            <AdminHeader title="Manage Showtimes" />
            <div className="admin-content">
                <div className="admin-page-header">
                    <h2 className="admin-page-title">Showtimes List</h2>
                    <button className="btn-primary" onClick={handleAdd}>
                        <Plus size={18} />
                        Add New Showtime
                    </button>
                </div>

                <div className="admin-card" style={{ padding: '0', overflow: 'hidden' }}>
                    {/* Toolbar */}
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--admin-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                        <div style={{ position: 'relative', maxWidth: '300px', width: '100%' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--admin-text-secondary)' }} />
                            <input
                                type="text"
                                placeholder="Search movie..."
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
                                    <th>Movie</th>
                                    <th>Cinema & Hall</th>
                                    <th>Date & Time</th>
                                    <th>Price</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>Loading...</td></tr>
                                ) : showtimes.filter(s => {
                                    const movieTitle = s.movie?.title || getMovieName(s.movie_id) || '';
                                    return movieTitle.toLowerCase().includes(searchTerm.toLowerCase());
                                }).map((item) => (
                                    <tr key={item.showtime_id}>
                                        <td style={{ color: 'var(--admin-text-secondary)' }}>#{item.showtime_id}</td>
                                        <td>
                                            <span style={{ fontWeight: '500' }}>{item.movie?.title || getMovieName(item.movie_id)}</span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                <span style={{ fontWeight: '500' }}>{item.theater?.name || getTheaterName(item.room?.theater_id) || '-'}</span>
                                                <span style={{ fontSize: '0.875rem', color: 'var(--admin-text-secondary)' }}>{item.room?.name || getRoomName(item.room_id)}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                                                    <Calendar size={14} color="var(--admin-text-secondary)" />
                                                    {item.start_time ? item.start_time.substring(0, 10) : ''}
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--admin-primary)' }}>
                                                    <Clock size={14} />
                                                    {item.start_time ? item.start_time.substring(11, 16) : ''}
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ fontWeight: '600' }}>{parseInt(item.base_price).toLocaleString()} VND</td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                <button className="action-btn edit" title="Edit" onClick={() => handleEdit(item)}>
                                                    <Edit size={18} />
                                                </button>
                                                <button className="action-btn delete" title="Delete" onClick={() => handleDelete(item.showtime_id)}>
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
                        <div className="admin-modal" style={{ maxWidth: '600px' }}>
                            <div className="modal-header">
                                <h3 className="modal-title">{editingShowtime ? 'Edit Showtime' : 'Add New Showtime'}</h3>
                                <button className="modal-close" onClick={() => setShowModal(false)}>
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label className="form-label">Movie</label>
                                        <select
                                            className="form-control"
                                            value={formData.movie_id}
                                            onChange={(e) => setFormData({ ...formData, movie_id: e.target.value })}
                                            required
                                        >
                                            <option value="">Select Movie</option>
                                            {movies.map(m => (
                                                <option key={m.movie_id} value={m.movie_id}>{m.title}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Cinema</label>
                                        <select
                                            className="form-control"
                                            value={formData.theater_id}
                                            onChange={(e) => handleTheaterChange(e.target.value)}
                                            required
                                        >
                                            <option value="">Select Cinema</option>
                                            {theaters.map(t => (
                                                <option key={t.theater_id} value={t.theater_id}>{t.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Hall / Room</label>
                                        <select
                                            className="form-control"
                                            value={formData.room_id}
                                            onChange={(e) => setFormData({ ...formData, room_id: e.target.value })}
                                            required
                                            disabled={!formData.theater_id}
                                        >
                                            <option value="">Select Room</option>
                                            {filteredRooms.map(r => (
                                                <option key={r.room_id} value={r.room_id}>{r.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                        <div className="form-group">
                                            <label className="form-label">Date</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={formData.show_date}
                                                onChange={(e) => setFormData({ ...formData, show_date: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Time</label>
                                            <input
                                                type="time"
                                                className="form-control"
                                                value={formData.show_time}
                                                onChange={(e) => setFormData({ ...formData, show_time: e.target.value })}
                                                required
                                            />
                                            {endTime && (
                                                <div style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--admin-text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <Clock size={14} />
                                                    Expected End: <span style={{ color: 'var(--admin-primary)', fontWeight: '600' }}>{endTime}</span> (incl. 15m cleaning)
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Base Price (VND)</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            value={formData.base_price}
                                            onChange={(e) => setFormData({ ...formData, base_price: e.target.value })}
                                            placeholder="e.g. 80000"
                                            required
                                        />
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

export default ManageShowtimes;

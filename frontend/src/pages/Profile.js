import React, { useState, useEffect, useContext } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, LogOut, Ticket, Calendar, MapPin, Clock } from 'lucide-react';
import Navbar from '../components/Navbar';
import bookingService from '../services/bookingService';
import { Link, useNavigate } from 'react-router-dom';
import './Profile.css';
import EditProfileModal from '../components/EditProfileModal';

const Profile = () => {
    const { user, updateUser: updateAuthUser, logout } = useAuth();
    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [activeTab, setActiveTab] = useState('upcoming'); // upcoming | past
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                setLoading(true);
                const data = await bookingService.getUserBookings({ type: activeTab });
                setBookings(data.data || []);
            } catch (err) {
                console.error("Failed to fetch bookings", err);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchBookings();
        }
    }, [user, activeTab]);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handleProfileUpdate = (updatedUser) => {
        // We need to update the global auth state.
        // Usually, we can just update localStorage and reload, but updating context is better.
        // If AuthContext doesn't expose a direct update method, we might need to rely on it reading from localStorage or add one.
        // For now, let's assume updateAuthUser (aliased from login? or check if there is an update method) or simple reload.

        // Let's hack: update localStorage and refresh page if context doesn't support live update easily without login params.
        localStorage.setItem('user', JSON.stringify(updatedUser));
        window.location.reload();
    };

    if (!user) return null;

    return (
        <div className="profile-page">
            <Navbar />
            <div className="container profile-container">
                {/* Sidebar */}
                <aside className="profile-sidebar">
                    <div className="user-card">
                        <div className="user-avatar">
                            <span className="text-2xl font-bold">{user.name.charAt(0).toUpperCase()}</span>
                        </div>
                        <h3>{user.name}</h3>
                        <p>{user.email}</p>

                        <div className="user-meta mt-3 text-sm text-gray-400 space-y-1">
                            {user.phone && <div className="flex items-center gap-2"><span className="opacity-75">📞</span> {user.phone}</div>}
                            {user.preferred_city && <div className="flex items-center gap-2"><MapPin size={14} /> {user.preferred_city}</div>}
                        </div>

                        <button
                            onClick={() => setIsEditModalOpen(true)}
                            className="mt-4 w-full py-2 px-4 rounded-lg bg-white/5 hover:bg-white/10 text-white text-sm font-medium border border-white/10 transition-colors"
                        >
                            Edit Profile
                        </button>
                    </div>

                    <nav className="profile-nav">
                        <button className={`nav-item ${activeTab === 'upcoming' ? 'active' : ''}`} onClick={() => setActiveTab('upcoming')}>
                            <Ticket size={20} /> Upcoming Bookings
                        </button>
                        <button className={`nav-item ${activeTab === 'past' ? 'active' : ''}`} onClick={() => setActiveTab('past')}>
                            <Calendar size={20} /> Past History
                        </button>
                        <button className="nav-item text-red-500 hover:bg-red-500/10 mt-auto" onClick={handleLogout}>
                            <LogOut size={20} /> Logout
                        </button>
                    </nav>
                </aside>

                {/* Content */}
                <main className="profile-content">
                    <div className="content-header">
                        <h1>{activeTab === 'upcoming' ? 'Upcoming Bookings' : 'Booking History'}</h1>
                    </div>

                    <div className="bookings-list">
                        {loading ? (
                            <div className="text-center py-10 opacity-50">Loading...</div>
                        ) : bookings.length > 0 ? (
                            bookings.map(booking => (
                                <div key={booking.booking_id} className="booking-card">
                                    <div className="booking-poster">
                                        <img src={booking.showtime.movie.poster_url || booking.showtime.movie.image} alt={booking.showtime.movie.title} />
                                    </div>
                                    <div className="booking-details">
                                        <div className="booking-header-row">
                                            <h3>{booking.showtime.movie.title}</h3>
                                            <span className={`status-badge ${booking.status}`}>{booking.status}</span>
                                        </div>

                                        <div className="booking-info-grid">
                                            <div className="info-item">
                                                <Calendar size={16} />
                                                <span>{new Date(booking.showtime.start_time).toLocaleDateString()}</span>
                                            </div>
                                            <div className="info-item">
                                                <Clock size={16} />
                                                <span>{new Date(booking.showtime.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                            <div className="info-item">
                                                <MapPin size={16} />
                                                <span>{booking.showtime.room.theater.name} - {booking.showtime.room.name}</span>
                                            </div>
                                        </div>

                                        <div className="booking-footer-row">
                                            <span className="seats-text">
                                                Seats: {booking.seats.map(s => `${s.row}${s.number}`).join(', ')}
                                            </span>
                                            {booking.status === 'confirmed' && (
                                                <Link to={`/eticket/${booking.booking_id}`} className="btn-view-ticket">
                                                    View Ticket
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="empty-state">
                                <Ticket size={48} />
                                <p>No {activeTab === 'upcoming' ? 'upcoming' : 'past'} bookings found.</p>
                                <Link to="/" className="btn-browse">Browse Movies</Link>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* Edit Profile Modal */}
            {isEditModalOpen && (
                <EditProfileModal
                    user={user}
                    onClose={() => setIsEditModalOpen(false)}
                    onUpdate={handleProfileUpdate}
                />
            )}
        </div>
    );
};

export default Profile;

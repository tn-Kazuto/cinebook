import React from 'react';
import { Users, Film, Calendar, DollarSign, TrendingUp, Activity, Download, Clock } from 'lucide-react';
import adminService from '../../services/adminService';
import AdminHeader from '../../components/Admin/AdminHeader';
const AdminDashboard = () => {
    const [stats, setStats] = React.useState(null);
    const [bookings, setBookings] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, bookingsRes] = await Promise.all([
                    adminService.getDashboardStats(),
                    adminService.getRecentBookings()
                ]);

                if (statsRes.data.success) {
                    setStats(statsRes.data.data);
                }

                if (bookingsRes.data.success) {
                    setBookings(bookingsRes.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleExport = async () => {
        try {
            const response = await adminService.exportDashboardStats();
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `revenue_report_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Export failed:", error);
            alert("Failed to export report. Please try again.");
        }
    };

    if (loading) return <div className="p-8 text-white">Loading dashboard...</div>;
    if (!stats) return <div className="p-8 text-white">Failed to load dashboard data.</div>;

    return (
        <>
            <div className="flex justify-between items-center mb-8">
                <AdminHeader title="Dashboard" />
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors h-10 mt-4 border-none cursor-pointer"
                >
                    <Download size={18} />
                    Export Report
                </button>
            </div>
            <div className="admin-content">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '32px' }}>
                    {/* Stats Card 1 */}
                    <div className="admin-card stats-card" style={{ background: 'linear-gradient(135deg, #e50914, #b20710)', color: 'white' }}>
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <h3 style={{ fontSize: '0.875rem', opacity: 0.9, marginBottom: '8px' }}>Total Bookings</h3>
                            <p style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '4px' }}>{stats.bookings.total}</p>
                            <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '12px' }}>
                                {stats.bookings.growth > 0 ? '+' : ''}{stats.bookings.growth}% vs last month
                            </span>
                        </div>
                        <Calendar size={100} className="stats-icon" style={{ color: 'white', opacity: 0.2 }} />
                    </div>

                    {/* Stats Card 2 */}
                    <div className="admin-card stats-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div>
                                <h3 style={{ fontSize: '0.875rem', color: 'var(--admin-text-secondary)', marginBottom: '8px' }}>Total Revenue</h3>
                                <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--admin-text-main)', marginBottom: '4px' }}>
                                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(stats.revenue.total)}
                                </p>
                                <span style={{ fontSize: '0.75rem', color: 'var(--admin-success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <TrendingUp size={14} /> {stats.revenue.growth > 0 ? '+' : ''}{stats.revenue.growth}%
                                </span>
                            </div>
                            <div style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '12px', borderRadius: '50%', color: 'var(--admin-success)' }}>
                                <DollarSign size={24} />
                            </div>
                        </div>
                    </div>

                    {/* Stats Card 3 */}
                    <div className="admin-card stats-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div>
                                <h3 style={{ fontSize: '0.875rem', color: 'var(--admin-text-secondary)', marginBottom: '8px' }}>Registered Users</h3>
                                <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--admin-text-main)', marginBottom: '4px' }}>{stats.users.total}</p>
                                <span style={{ fontSize: '0.75rem', color: 'var(--admin-success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <TrendingUp size={14} /> +{stats.users.new} new
                                </span>
                            </div>
                            <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '12px', borderRadius: '50%', color: 'var(--admin-warning)' }}>
                                <Users size={24} />
                            </div>
                        </div>
                    </div>

                    {/* Stats Card 4 */}
                    <div className="admin-card stats-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div>
                                <h3 style={{ fontSize: '0.875rem', color: 'var(--admin-text-secondary)', marginBottom: '8px' }}>Active Movies</h3>
                                <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--admin-text-main)', marginBottom: '4px' }}>{stats.movies.active}</p>
                                <span style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)' }}>
                                    Now Showing
                                </span>
                            </div>
                            <div style={{ background: 'rgba(229, 9, 20, 0.1)', padding: '12px', borderRadius: '50%', color: 'var(--admin-primary)' }}>
                                <Film size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Advanced Reports Section */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '24px', marginBottom: '32px' }}>
                    {/* Revenue by Theater */}
                    <div className="admin-card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--admin-border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ padding: '8px', background: 'rgba(34, 197, 94, 0.1)', borderRadius: '8px', color: 'var(--admin-success)' }}>
                                <DollarSign size={20} />
                            </div>
                            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '700', color: 'var(--admin-text-main)' }}>Revenue by Theater</h3>
                        </div>
                        <div className="admin-table-container" style={{ border: 'none', borderRadius: '0', flex: 1 }}>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Theater Name</th>
                                        <th style={{ textAlign: 'right' }}>Total Revenue</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats?.revenue_by_theater?.map((item, idx) => (
                                        <tr key={idx}>
                                            <td style={{ fontWeight: '600', color: 'var(--admin-text-main)' }}>{item.name}</td>
                                            <td style={{ textAlign: 'right', fontWeight: '800', color: 'var(--admin-success)', fontSize: '1.05rem' }}>
                                                {parseInt(item.revenue).toLocaleString()} <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>VND</span>
                                            </td>
                                        </tr>
                                    ))}
                                    {(!stats?.revenue_by_theater || stats.revenue_by_theater.length === 0) && (
                                        <tr><td colSpan="2" style={{ textAlign: 'center', padding: '40px', color: 'var(--admin-text-secondary)' }}>No theater revenue data yet</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Popular Movies */}
                    <div className="admin-card" style={{ padding: '0', overflow: 'hidden' }}>
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--admin-border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ padding: '8px', background: 'rgba(229, 9, 20, 0.1)', borderRadius: '8px', color: 'var(--admin-primary)' }}>
                                <TrendingUp size={20} />
                            </div>
                            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '700', color: 'var(--admin-text-main)' }}>Top Performing Movies</h3>
                        </div>
                        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {stats?.popular_movies?.map((movie, idx) => (
                                <div key={idx} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px',
                                    background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--admin-border)',
                                    transition: 'all 0.2s ease'
                                }} className="hover-highlight">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                        <div style={{
                                            width: '36px', height: '36px', minWidth: '36px', borderRadius: '10px',
                                            background: idx === 0 ? 'linear-gradient(135deg, #f59e0b, #d97706)' :
                                                idx === 1 ? 'linear-gradient(135deg, #94a3b8, #475569)' :
                                                    idx === 2 ? 'linear-gradient(135deg, #b45309, #78350f)' : 'rgba(255,255,255,0.05)',
                                            color: idx < 3 ? 'white' : 'var(--admin-text-secondary)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '16px',
                                            boxShadow: idx < 3 ? '0 4px 12px rgba(0,0,0,0.3)' : 'none'
                                        }}>
                                            {idx + 1}
                                        </div>
                                        <div>
                                            <p style={{ margin: '0 0 2px 0', fontWeight: '700', color: 'var(--admin-text-main)', fontSize: '1rem' }}>{movie.title}</p>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <Users size={12} /> {movie.total_bookings} Bookings
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <span style={{ fontWeight: '800', color: 'var(--admin-success)', fontSize: '1rem', display: 'block' }}>
                                            {parseInt(movie.revenue).toLocaleString()} <span style={{ fontSize: '0.7rem' }}>VND</span>
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {(!stats?.popular_movies || stats.popular_movies.length === 0) && (
                                <div style={{ textAlign: 'center', padding: '40px' }}>
                                    <Film size={40} style={{ color: 'var(--admin-border)', marginBottom: '12px' }} />
                                    <p style={{ margin: 0, color: 'var(--admin-text-secondary)' }}>No movie stats available</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
                    <div className="admin-card" style={{ padding: '0', overflow: 'hidden' }}>
                        <div style={{ padding: '24px', borderBottom: '1px solid var(--admin-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ padding: '8px', background: 'rgba(229, 9, 20, 0.1)', borderRadius: '8px', color: 'var(--admin-primary)' }}>
                                    <Calendar size={20} />
                                </div>
                                <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '700', color: 'var(--admin-text-main)' }}>Recent Transactions</h3>
                            </div>
                        </div>
                        <div className="admin-table-container" style={{ border: 'none', borderRadius: '0' }}>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>CODE</th>
                                        <th>Customer</th>
                                        <th>Movie</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: 'right' }}>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookings.map((booking) => (
                                        <tr key={booking.id}>
                                            <td style={{ fontWeight: '700', color: 'var(--admin-primary)', fontSize: '0.85rem' }}>{booking.id}</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <div style={{
                                                        width: '28px', height: '28px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px',
                                                        fontWeight: 'bold', color: 'var(--admin-text-main)', border: '1px solid var(--admin-border)'
                                                    }}>
                                                        {booking.user.charAt(0)}
                                                    </div>
                                                    <span style={{ fontWeight: '500' }}>{booking.user}</span>
                                                </div>
                                            </td>
                                            <td style={{ fontWeight: '500' }}>{booking.movie}</td>
                                            <td style={{ color: 'var(--admin-text-secondary)', fontSize: '0.9rem' }}>{booking.date}</td>
                                            <td>
                                                <span className={`status-badge ${booking.status === 'Confirmed' ? 'status-active' :
                                                    booking.status === 'Cancelled' ? 'status-inactive' : 'status-inactive'
                                                    }`} style={booking.status === 'Cancelled' ? { backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5' } :
                                                        booking.status === 'Expired' ? { backgroundColor: 'rgba(255, 255, 255, 0.05)', color: '#a0a0a0' } : {}}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td style={{ textAlign: 'right', fontWeight: '700', color: 'var(--admin-text-main)' }}>{booking.amount}</td>
                                        </tr>
                                    ))}
                                    {bookings.length === 0 && (
                                        <tr>
                                            <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--admin-text-secondary)' }}>
                                                No bookings recorded in the system
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="admin-card" style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ padding: '8px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', color: '#3b82f6' }}>
                                    <Activity size={20} />
                                </div>
                                <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '700', color: 'var(--admin-text-main)' }}>System Health</h3>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
                            {[
                                { label: 'Server Instance', status: 'Healthy', color: '#22c55e' },
                                { label: 'Database Node', status: 'Stable', color: '#22c55e' },
                                { label: 'Mail Server', status: 'Active', color: '#22c55e' },
                                { label: 'Redis Cache', status: 'Online', color: '#22c55e' }
                            ].map((item, index) => (
                                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid var(--admin-border)' }}>
                                    <span style={{ color: 'var(--admin-text-secondary)', fontWeight: '500' }}>{item.label}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', color: 'var(--admin-text-main)', fontSize: '0.9rem' }}>
                                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}` }}></span>
                                        {item.status}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div style={{ marginTop: '32px', padding: '20px', background: 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))', borderRadius: '12px', border: '1px solid var(--admin-border)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                <Clock size={16} color="var(--admin-text-secondary)" />
                                <h4 style={{ margin: '0', fontSize: '0.875rem', fontWeight: '600', color: 'var(--admin-text-main)' }}>System Timezone</h4>
                            </div>
                            <p style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: 'var(--admin-primary)' }}>
                                {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
                            </p>
                            <p style={{ margin: '4px 0 0 0', fontSize: '0.75rem', color: 'var(--admin-text-secondary)' }}>
                                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminDashboard;

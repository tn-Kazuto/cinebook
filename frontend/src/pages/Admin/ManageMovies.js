import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import adminService from '../../services/adminService';
import AdminHeader from '../../components/Admin/AdminHeader';
import { Edit, Trash2, Plus, Search, Filter, X, Eye, EyeOff } from 'lucide-react';

const ManageMovies = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingMovie, setEditingMovie] = useState(null);
    const [metadata, setMetadata] = useState({ genres: [], languages: [] });

    const initialFormState = {
        title: '',
        duration: '',
        release_date: '',
        age_rating: 'P',
        status: 'coming_soon', // now_showing, coming_soon, ended
        poster_url: '',
        trailer_url: '',
        description: '',
        genre_ids: [],
        language_ids: []
    };

    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        fetchMovies();
        fetchMetadata();
    }, []);

    const fetchMetadata = async () => {
        try {
            const res = await adminService.getMetadata();
            if (res.data.success) {
                setMetadata(res.data.data);
            }
        } catch (error) {
            console.error("Error fetching metadata", error);
        }
    };

    const fetchMovies = async () => {
        try {
            const response = await adminService.getList('movies');
            if (response.data.success) {
                setMovies(response.data.data.data || response.data.data);
            }
        } catch (error) {
            console.error("Error fetching movies:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingMovie(null);
        setFormData(initialFormState);
        setShowModal(true);
    };

    const handleEdit = (movie) => {
        setEditingMovie(movie);
        setFormData({
            title: movie.title,
            duration: movie.duration,
            release_date: movie.release_date ? movie.release_date.substring(0, 10) : '',
            age_rating: movie.age_rating || 'P',
            status: movie.status || 'coming_soon',
            poster_url: movie.poster_url || '',
            trailer_url: movie.trailer_url || '',
            description: movie.description || '',
            genre_ids: movie.genres ? movie.genres.map(g => g.genre_id) : [],
            language_ids: movie.languages ? movie.languages.map(l => l.language_id) : []
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this movie?')) {
            try {
                await adminService.deleteResource('movies', id);
                fetchMovies();
            } catch (error) {
                console.error("Error deleting movie:", error);
                alert("Failed to delete movie");
            }
        }
    };

    const handleStatusToggle = async (movie) => {
        const newStatus = movie.status === 'now_showing' ? 'ended' : 'now_showing';
        try {
            await adminService.updateResource('movies', movie.movie_id, { ...movie, status: newStatus });
            fetchMovies();
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingMovie) {
                await adminService.updateResource('movies', editingMovie.movie_id, formData);
            } else {
                await adminService.createResource('movies', formData);
            }
            fetchMovies();
            setShowModal(false);
        } catch (error) {
            console.error("Error saving movie:", error);
            const message = error.response?.data?.message || "Failed to save movie";
            const errors = error.response?.data?.errors;

            if (errors) {
                const errorMessages = Object.values(errors).flat().join('\n');
                alert(`${message}:\n${errorMessages}`);
            } else {
                alert(message);
            }
        }
    };

    return (
        <>
            <AdminHeader title="Manage Movies" />
            <div className="admin-content">
                <div className="admin-page-header">
                    <h2 className="admin-page-title">Movie List</h2>
                    <button className="btn-primary" onClick={handleAdd}>
                        <Plus size={18} />
                        Add New Movie
                    </button>
                </div>

                <div className="admin-card" style={{ padding: '0', overflow: 'hidden' }}>
                    {/* Toolbar */}
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--admin-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                        <div style={{ position: 'relative', maxWidth: '300px', width: '100%' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--admin-text-secondary)' }} />
                            <input
                                type="text"
                                placeholder="Search movies..."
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
                                    <th>Title</th>
                                    <th>Duration</th>
                                    <th>Release Date</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>Loading...</td></tr>
                                ) : movies.filter(m => m.title.toLowerCase().includes(searchTerm.toLowerCase())).map((movie, index) => (
                                    <tr key={movie.movie_id}>
                                        <td style={{ color: 'var(--admin-text-secondary)' }}>#{movie.movie_id}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                {movie.poster_url ? (
                                                    <img
                                                        src={movie.poster_url}
                                                        alt={movie.title}
                                                        style={{ width: '40px', height: '60px', objectFit: 'cover', borderRadius: '4px' }}
                                                    />
                                                ) : <div style={{ width: 40, height: 60, background: '#333', borderRadius: 4 }}></div>}
                                                <div>
                                                    <div style={{ fontWeight: '500' }}>{movie.title}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--admin-text-secondary)' }}>
                                                        {movie.age_rating}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{movie.duration} mins</td>
                                        <td>{movie.release_date}</td>
                                        <td>
                                            <span
                                                className={`status-badge ${movie.status === 'now_showing' ? 'status-active' : movie.status === 'coming_soon' ? 'status-inactive' : ''}`}
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => handleStatusToggle(movie)}
                                                title="Click to toggle status"
                                            >
                                                {movie.status === 'now_showing' ? 'Now Showing' : movie.status === 'coming_soon' ? 'Coming Soon' : 'Ended'}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                <button className="action-btn edit" title="Edit" onClick={() => handleEdit(movie)}>
                                                    <Edit size={18} />
                                                </button>
                                                <button className="action-btn delete" title="Delete" onClick={() => handleDelete(movie.movie_id)}>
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
                        <div className="admin-modal" style={{ maxWidth: '700px' }}>
                            <div className="modal-header">
                                <h3 className="modal-title">{editingMovie ? 'Edit Movie' : 'Add New Movie'}</h3>
                                <button className="modal-close" onClick={() => setShowModal(false)}>
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label className="form-label">Title</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                        <div className="form-group">
                                            <label className="form-label">Duration (mins)</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                value={formData.duration}
                                                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                                placeholder="e.g. 120"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Release Date</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={formData.release_date}
                                                onChange={(e) => setFormData({ ...formData, release_date: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                        <div className="form-group">
                                            <label className="form-label">Age Rating</label>
                                            <select
                                                className="form-control"
                                                value={formData.age_rating}
                                                onChange={(e) => setFormData({ ...formData, age_rating: e.target.value })}
                                            >
                                                <option value="P">P - General</option>
                                                <option value="K">K - Under 13</option>
                                                <option value="C13">C13 - 13+</option>
                                                <option value="C16">C16 - 16+</option>
                                                <option value="C18">C18 - 18+</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Status</label>
                                            <select
                                                className="form-control"
                                                value={formData.status}
                                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                            >
                                                <option value="coming_soon">Coming Soon</option>
                                                <option value="now_showing">Now Showing</option>
                                                <option value="ended">Ended</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Poster URL</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.poster_url}
                                            onChange={(e) => setFormData({ ...formData, poster_url: e.target.value })}
                                            placeholder="https://..."
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Trailer URL</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.trailer_url}
                                            onChange={(e) => setFormData({ ...formData, trailer_url: e.target.value })}
                                            placeholder="https://youtube.com/..."
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Description</label>
                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        ></textarea>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                        <div className="form-group">
                                            <label className="form-label">Genres</label>
                                            <div style={{
                                                display: 'flex',
                                                flexWrap: 'wrap',
                                                gap: '8px',
                                                maxHeight: '120px',
                                                overflowY: 'auto',
                                                padding: '10px',
                                                background: 'rgba(255,255,255,0.05)',
                                                borderRadius: '8px',
                                                border: '1px solid var(--admin-border)'
                                            }}>
                                                {metadata.genres.map(genre => (
                                                    <label key={genre.genre_id} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', cursor: 'pointer' }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.genre_ids.includes(genre.genre_id)}
                                                            onChange={(e) => {
                                                                if (e.target.checked) {
                                                                    setFormData({ ...formData, genre_ids: [...formData.genre_ids, genre.genre_id] });
                                                                } else {
                                                                    setFormData({ ...formData, genre_ids: formData.genre_ids.filter(id => id !== genre.genre_id) });
                                                                }
                                                            }}
                                                        />
                                                        {genre.name}
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Languages</label>
                                            <div style={{
                                                display: 'flex',
                                                flexWrap: 'wrap',
                                                gap: '8px',
                                                maxHeight: '120px',
                                                overflowY: 'auto',
                                                padding: '10px',
                                                background: 'rgba(255,255,255,0.05)',
                                                borderRadius: '8px',
                                                border: '1px solid var(--admin-border)'
                                            }}>
                                                {metadata.languages.map(lang => (
                                                    <label key={lang.language_id} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', cursor: 'pointer' }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.language_ids.includes(lang.language_id)}
                                                            onChange={(e) => {
                                                                if (e.target.checked) {
                                                                    setFormData({ ...formData, language_ids: [...formData.language_ids, lang.language_id] });
                                                                } else {
                                                                    setFormData({ ...formData, language_ids: formData.language_ids.filter(id => id !== lang.language_id) });
                                                                }
                                                            }}
                                                        />
                                                        {lang.name}
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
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

export default ManageMovies;

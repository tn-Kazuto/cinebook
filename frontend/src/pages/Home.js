import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Banner from '../components/Banner';
import MovieCard from '../components/MovieCard';
import Footer from '../components/Footer';
import movieService from '../services/movieService';
import './Home.css';
import { ChevronRight, Loader2, Calendar, Tag, TicketPercent } from 'lucide-react';
import eventData from '../data/events.json';

const Home = () => {
    const [nowShowing, setNowShowing] = useState([]);
    const [comingSoon, setComingSoon] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMovies = async () => {
            try {
                setLoading(true);
                const [nowShowingRes, comingSoonRes] = await Promise.all([
                    movieService.getMovies({ status: 'now_showing', per_page: 10 }),
                    movieService.getMovies({ status: 'coming_soon', per_page: 10 })
                ]);

                setNowShowing(nowShowingRes.data || []);
                setComingSoon(comingSoonRes.data || []);
            } catch (err) {
                console.error("Failed to fetch movies:", err);
                setError("Could not load movies at this time.");
            } finally {
                setLoading(false);
            }
        };

        fetchMovies();
    }, []);

    const MovieGrid = ({ movies }) => (
        <div className="movies-grid">
            {movies.map(movie => (
                <MovieCard
                    key={movie.movie_id}
                    movie={{
                        id: movie.movie_id,
                        title: movie.title,
                        poster: movie.poster_url || movie.image,
                        rating: parseFloat(movie.average_rating) || parseFloat(movie.rating) || 0,
                        duration: `${movie.duration} min`,
                        genre: Array.isArray(movie.genres) ? movie.genres.map(g => g.name).slice(0, 2).join(', ') : '',
                        year: new Date(movie.release_date).getFullYear()
                    }}
                />
            ))}
        </div>
    );

    return (
        <div className="home-page">
            <Navbar />
            <Banner />

            {/* Now Showing Section */}
            <section className="movies-section container">
                <div className="section-header">
                    <h2 className="section-title">Now Showing</h2>
                    <a href="/movies?status=now_showing" className="view-all">
                        View All <ChevronRight size={18} />
                    </a>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <Loader2 className="animate-spin" size={40} />
                        <p>Loading movies...</p>
                    </div>
                ) : error ? (
                    <div className="error-state"><p>{error}</p></div>
                ) : (
                    <MovieGrid movies={nowShowing} />
                )}
            </section>

            {/* Coming Soon Section */}
            <section className="movies-section container">
                <div className="section-header">
                    <h2 className="section-title">Coming Soon</h2>
                    <a href="/movies?status=coming_soon" className="view-all">
                        View All <ChevronRight size={18} />
                    </a>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <Loader2 className="animate-spin" size={40} />
                        <p>Loading movies...</p>
                    </div>
                ) : (
                    <MovieGrid movies={comingSoon} />
                )}
            </section>

            {/* Offers Section */}
            <section className="events-section container">
                <div className="section-header">
                    <h2 className="section-title">Special Offers</h2>
                    <a href="/offers" className="view-all">
                        View All
                        <ChevronRight size={18} />
                    </a>
                </div>

                <div className="events-grid">
                    {eventData.filter(item => item.type === 'offer').slice(0, 3).map(offer => (
                        <div key={offer.id} className="event-card" onClick={() => navigate(`/promotion/${offer.id}`)} style={{ cursor: 'pointer' }}>
                            <div className="event-image">
                                <img src={offer.image} alt={offer.title} />
                                <div className="event-tag" style={{ backgroundColor: '#eab308', color: '#000' }}>
                                    <TicketPercent size={12} />
                                    {offer.tag}
                                </div>
                            </div>
                            <div className="event-info">
                                <div className="event-date">
                                    <Calendar size={14} />
                                    <span>{offer.date}</span>
                                </div>
                                <h3 className="event-title">{offer.title}</h3>
                                <p className="event-description">{offer.description}</p>
                                <button className="event-btn" onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/promotion/${offer.id}`);
                                }}>Get Offer</button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Events Section */}
            <section className="events-section container">
                <div className="section-header">
                    <h2 className="section-title">Upcoming Events</h2>
                    <a href="/events" className="view-all">
                        View All
                        <ChevronRight size={18} />
                    </a>
                </div>

                <div className="events-grid">
                    {eventData.filter(item => item.type === 'event').slice(0, 3).map(event => (
                        <div key={event.id} className="event-card" onClick={() => navigate(`/promotion/${event.id}`)} style={{ cursor: 'pointer' }}>
                            <div className="event-image">
                                <img src={event.image} alt={event.title} />
                                <div className="event-tag">
                                    <Tag size={12} />
                                    {event.tag}
                                </div>
                            </div>
                            <div className="event-info">
                                <div className="event-date">
                                    <Calendar size={14} />
                                    <span>{event.date}</span>
                                </div>
                                <h3 className="event-title">{event.title}</h3>
                                <p className="event-description">{event.description}</p>
                                <button className="event-btn" onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/promotion/${event.id}`);
                                }}>Learn More</button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default Home;

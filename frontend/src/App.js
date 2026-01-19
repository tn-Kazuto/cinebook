import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import './App.css';

import { AuthProvider } from './context/AuthContext';

import MovieDetails from './pages/MovieDetails';
import Movies from './pages/Movies';
import Cinemas from './pages/Cinemas';
import Offers from './pages/Offers';
import Events from './pages/Events';
import PromotionDetails from './pages/PromotionDetails';
import Booking from './pages/Booking';
import Payment from './pages/Payment';
import BookingSuccess from './pages/BookingSuccess';
import Profile from './pages/Profile';
import AdminRoute from './components/AdminRoute';
import PrivateRoute from './components/PrivateRoute';
import AdminLayout from './components/Admin/AdminLayout';
import AdminDashboard from './pages/Admin/AdminDashboard';
import ManageMovies from './pages/Admin/ManageMovies';
import ManageCinemas from './pages/Admin/ManageCinemas';
import ManageRooms from './pages/Admin/ManageRooms';
import ManageShowtimes from './pages/Admin/ManageShowtimes';
import ManageOffers from './pages/Admin/ManageOffers';
import ManageBookings from './pages/Admin/ManageBookings';
import ManageUsers from './pages/Admin/ManageUsers';
import ManageReviews from './pages/Admin/ManageReviews';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/movies" element={<Movies />} />
            <Route path="/movies/:id" element={<MovieDetails />} />
            <Route path="/cinemas" element={<Cinemas />} />
            <Route path="/offers" element={<Offers />} />
            <Route path="/events" element={<Events />} />
            <Route path="/promotion/:id" element={<PromotionDetails />} />

            <Route path="/booking/movie/:movieId" element={<Booking />} />
            <Route path="/payment/:bookingId" element={<Payment />} />
            <Route path="/eticket/:bookingId" element={<BookingSuccess />} />
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="movies" element={<ManageMovies />} />
              <Route path="cinemas" element={<ManageCinemas />} />
              <Route path="rooms" element={<ManageRooms />} />
              <Route path="showtimes" element={<ManageShowtimes />} />
              <Route path="offers" element={<ManageOffers />} />
              <Route path="bookings" element={<ManageBookings />} />
              <Route path="users" element={<ManageUsers />} />
              <Route path="reviews" element={<ManageReviews />} />
            </Route>

          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}


export default App;

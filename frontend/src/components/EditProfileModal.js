
import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import authService from '../services/authService';

const EditProfileModal = ({ user, onClose, onUpdate }) => {
    const [formData, setFormData] = useState({
        name: user.name || '',
        phone: user.phone || '',
        date_of_birth: user.date_of_birth || '',
        preferred_language: user.preferred_language || '',
        preferred_city: user.preferred_city || ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await authService.updateProfile(formData);
            if (response.success) {
                onUpdate(response.data);
                onClose();
            } else {
                setError(response.message || 'Failed to update profile');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-[#1a1d2e] rounded-xl w-full max-w-md overflow-hidden shadow-2xl border border-white/10">
                <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#252a41]">
                    <h2 className="text-xl font-bold text-white">Edit Profile</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-gray-300 text-sm font-medium">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full bg-[#0f111a] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#e50914] transition-colors"
                            placeholder="Your full name"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-gray-300 text-sm font-medium">Phone Number</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            className="w-full bg-[#0f111a] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#e50914] transition-colors"
                            placeholder="Your phone number"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-gray-300 text-sm font-medium">Date of Birth</label>
                        <input
                            type="date"
                            name="date_of_birth"
                            value={formData.date_of_birth}
                            onChange={handleChange}
                            className="w-full bg-[#0f111a] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#e50914] transition-colors"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-gray-300 text-sm font-medium">Preferred Language</label>
                            <select
                                name="preferred_language"
                                value={formData.preferred_language}
                                onChange={handleChange}
                                className="w-full bg-[#0f111a] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#e50914] transition-colors appearance-none"
                            >
                                <option value="">Select Language</option>
                                <option value="English">English</option>
                                <option value="Vietnamese">Vietnamese</option>
                                <option value="Korean">Korean</option>
                                <option value="Japanese">Japanese</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-gray-300 text-sm font-medium">Preferred City</label>
                            <input
                                type="text"
                                name="preferred_city"
                                value={formData.preferred_city}
                                onChange={handleChange}
                                className="w-full bg-[#0f111a] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#e50914] transition-colors"
                                placeholder="e.g. Hanoi"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 transition-colors font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2.5 rounded-lg bg-[#e50914] text-white hover:bg-[#b20710] transition-colors font-medium flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProfileModal;

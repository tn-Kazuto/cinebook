import React from 'react';
import AdminHeader from '../../components/Admin/AdminHeader';

const AdminSettings = () => {
    return (
        <>
            <AdminHeader title="Settings" />
            <div className="admin-content">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                    <div className="admin-card">
                        <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            System Configuration
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div className="form-group">
                                <label className="form-label">Website Name</label>
                                <input type="text" className="form-control" defaultValue="CineBook Premium" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Contact Email</label>
                                <input type="email" className="form-control" defaultValue="support@cinebook.com" />
                            </div>
                            <div className="form-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>Maintenance Mode</span>
                                <input type="checkbox" style={{ width: '20px', height: '20px' }} />
                            </div>
                        </div>
                        <button className="btn-primary" style={{ marginTop: '20px', width: '100%' }}>Save Configuration</button>
                    </div>

                    <div className="admin-card">
                        <h3 style={{ marginBottom: '20px' }}>Booking Settings</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div className="form-group">
                                <label className="form-label">Cleaning Time (Minutes)</label>
                                <input type="number" className="form-control" defaultValue="15" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Max Tickets per Order</label>
                                <input type="number" className="form-control" defaultValue="8" />
                            </div>
                            <div className="form-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>Enable E-Ticket QR</span>
                                <input type="checkbox" defaultChecked style={{ width: '20px', height: '20px' }} />
                            </div>
                        </div>
                        <button className="btn-primary" style={{ marginTop: '20px', width: '100%' }}>Update Settings</button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminSettings;

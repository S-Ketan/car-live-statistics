import React, { useState } from 'react';
import logo from '../../assets/Logo-white-text.png';
import avatar from '../../assets/DefaultAvatar.webp';
import './ProfileEditPage.css';

const UserProfile: React.FC = () => {
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'Driver' | 'Mechanic' | 'Engineer'>('Engineer');
  const [editing, setEditing] = useState(false);


  const userData = {
    name: 'Max Mustermann',
    email: 'max.mustermann@example.com',
    role: 'Ingenieur',
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setEditing(false);
    console.log('Data saved!');
  };

  const handleCancel = () => {
    setEditing(false);
    console.log('Operation cancelled.');
  };
  const handleEdit = () => {
    console.log('Editing data');
    setEditing(true);
  };

  return (
    <div className="profile-container">
      <header className="header">
        <div className="brand">
          <img className="brand-logo" src={logo} alt="Car Live Statistics" />
        </div>
        <span className="header-status">Logged in: Engineer</span>
      </header>

      <div className="profile-content">
        <h2 className="section-title">{editing ? 'Edit' : 'Your'} Profile</h2>

        {/* --- General Information Section --- */}
        <section className="info-section">
          <h3 className="section-subtitle">General Information</h3>
          <div className="info-grid">
            <div className="profile-picture-area">
              <img className="profile-picture-circle" src={avatar} alt="Default avatar" />
              {editing && <button className="change-pic-button">Change Profile Picture</button>}
            </div>
            <div className="info-fields">
              <div className="form-group">
                <label>Name</label>
                <input type="text" defaultValue={userData.name} disabled={!editing} />
              </div>
              <div className="form-group">
                <label>E-Mail</label>
                <input type="email" defaultValue={userData.email} disabled={!editing} />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value as 'Driver' | 'Mechanic' | 'Engineer')} disabled={!editing}>
                  <option value="Driver">Driver</option>
                  <option value="Mechanic">Mechanic</option>
                  <option value="Engineer">Engineer</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {editing && <hr className="divider" />}

        {/* --- Security Section --- */}
        {editing && <section className="security-section">
          <h3 className="section-subtitle">Security</h3>
          <div className="security-grid">
            <div className="form-group">
              <label>Current Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
          </div>
        </section>}

        {/* --- Buttons --- */}
        {!editing && <div className="action-buttons">
          <button className="save-button" onClick={handleEdit}>
            Edit
          </button>
        </div>}
        {editing && <div className="action-buttons">
          <button className="save-button" onClick={handleSave}>
            Save
          </button>
          <button className="cancel-button" onClick={handleCancel}>
            Cancel
          </button>
        </div>}
      </div>
    </div>
  );
};

export default UserProfile;
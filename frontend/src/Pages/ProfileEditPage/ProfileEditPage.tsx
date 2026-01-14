import React, { useState, useEffect } from 'react';
import avatar from '../../assets/DefaultAvatar.webp';
import './ProfileEditPage.css';
import { useStateContext } from '../../Contexts/ContextProvider';

const API_URL = import.meta.env.VITE_API_URL;

interface UserData {
  id: number;
  name: string;
  email: string;
  avatar: string | null;
}

const UserProfile: React.FC = () => {
  const { user } = useStateContext();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<any>(null);
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'Driver' | 'Mechanic' | 'Engineer'>('Engineer');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchUserData(user.id);
    }
  }, [user]);

  const fetchUserData = async (userId: number) => {
    try {
      const response = await fetch(`${API_URL}/users/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch user data');
      const data = await response.json();
      setUserData(data);
      setName(data.name);
      setEmail(data.email);
      
      // Properly handle avatar - check if avatar exists and convert from Bytes
      if (data.avatar) {
        try {
          const uint8Array = new Uint8Array(data.avatar.data || data.avatar);
          const binaryString = String.fromCharCode(...uint8Array);
          const base64 = btoa(binaryString);
          setAvatarPreview(`data:image/png;base64,${base64}`);
        } catch (e) {
          setAvatarPreview(avatar);
        }
      } else {
        setAvatarPreview(avatar);
      }
    } catch (error) {
      alert('Failed to load profile data');
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.id) {
      alert('User not logged in');
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      alert('New passwords do not match');
      return;
    }

    try {
      const updateData: any = {
        name,
        email,
      };

      if (newPassword) {
        updateData.password = newPassword;
      }

      if (avatarFile) {
        const base64 = await fileToBase64(avatarFile);
        updateData.avatar = base64.split(',')[1]; // Remove data:image/...;base64, prefix
      } else if (avatarPreview === avatar) {
        // User removed the avatar - send null
        updateData.avatar = null;
      }

      const response = await fetch(`${API_URL}/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) throw new Error('Failed to update profile');
      
      alert('Profile updated successfully!');
      setEditing(false);
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setAvatarFile(null); // Clear the avatar file state
      setAvatarPreview(avatar); // Reset preview temporarily
      await new Promise(resolve => setTimeout(resolve, 100)); // Small delay before refetch
      await fetchUserData(user.id);
    } catch (error) {
      alert('Failed to update profile');
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleCancel = () => {
    setEditing(false);
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setAvatarFile(null);
    if (userData) {
      setName(userData.name);
      setEmail(userData.email);
      if (userData.avatar) {
        setAvatarPreview(`data:image/png;base64,${btoa(String.fromCharCode(...new Uint8Array((userData.avatar as any).data)))}`);
      } else {
        setAvatarPreview(avatar);
      }
    }
  };

  const handleEdit = () => {
    setEditing(true);
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview(avatar);
  };

  const handleDeleteAccount = async () => {
    if (!user?.id) {
      alert('User not logged in');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/users/${user.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to delete account');

      alert('Account deleted successfully');
      // Redirect to login or home page
      window.location.href = '/login';
    } catch (error) {
      alert('Failed to delete account');
    }
  };

  if (!userData) {
    return <div className="profile-container"><p>Loading...</p></div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-content">
        <h2 className="section-title">{editing ? 'Edit' : 'Your'} Profile</h2>

        {/* --- General Information Section --- */}
        <section className="info-section">
          <h3 className="section-subtitle">General Information</h3>
          <div className="info-grid">
            <div className="profile-picture-area">
              <img className="profile-picture-circle" src={avatarPreview ? avatarPreview : avatar} alt="Profile avatar" />
              {editing && (
                <div style={{ display: 'flex', gap: '8px', flexDirection: 'column', alignItems: 'center' }}>
                  <label className="change-pic-button" style={{ cursor: 'pointer' }}>
                    Change Profile Picture
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleAvatarChange} 
                      style={{ display: 'none' }}
                    />
                  </label>
                  <button 
                    type="button"
                    className="cancel-button" 
                    onClick={handleRemoveAvatar}
                    style={{ padding: '8px 16px', fontSize: '14px' }}
                  >
                    Remove Picture
                  </button>
                </div>
              )}
            </div>
            <div className="info-fields">
              <div className="form-group">
                <label>Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} disabled={!editing} />
              </div>
              <div className="form-group">
                <label>E-Mail</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!editing} />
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

        {editing && <hr className="divider" />}

        {/* --- Delete Account Section --- */}
        {editing && <section className="danger-section">
          <h3 className="section-subtitle" style={{ color: '#d32f2f' }}>Danger Zone</h3>
          <p style={{ marginBottom: '16px', color: '#666' }}>Permanently delete your account and all associated data.</p>
          <button 
            type="button"
            className="delete-button"
            onClick={handleDeleteAccount}
            style={{ backgroundColor: '#d32f2f', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}
          >
            Delete Account
          </button>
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
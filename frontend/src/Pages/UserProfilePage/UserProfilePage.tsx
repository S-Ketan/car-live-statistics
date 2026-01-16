import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import './UserProfilePage.css';
import avatarPlaceholder from '../../assets/DefaultAvatar.webp';
import { useStateContext } from '../../Contexts/ContextProvider';
import { getUserData, avatarBufferToDataUrl } from '../../features/users/usersApi';

interface RoleInfo {
  id: number;
  name: string;
}

interface ProfileData {
  id: number;
  name: string;
  email: string;
  avatar: any;
  role?: RoleInfo[];
}

const UserProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { token } = useStateContext();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [avatarSrc, setAvatarSrc] = useState<string>(avatarPlaceholder);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!id) {
        setError('User id is missing');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await getUserData(Number(id), token);
        setProfile(data as ProfileData);
        if (data.avatar) {
          try {
            setAvatarSrc(avatarBufferToDataUrl(data.avatar));
          } catch (conversionError) {
            setAvatarSrc(avatarPlaceholder);
          }
        } else {
          setAvatarSrc(avatarPlaceholder);
        }
      } catch (err) {
        setError('Failed to load user profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id, token]);

  if (loading) {
    return (
      <div className="profile-container">
        <div className="profile-content">
          <div className="user-profile-card">Loading profile...</div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="profile-container">
        <div className="profile-content">
          <div className="user-profile-card error">{error || 'User not found'}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-content">
        <h2 className="section-title">User Profile</h2>

        <section className="info-section">
          <div className="info-grid">
            <div className="profile-picture-area">
              <img className="profile-picture-circle" src={avatarSrc} alt={`${profile.name} avatar`} />
            </div>
            <div className="info-fields">
              <div className="form-group">
                <label>Name</label>
                <input type="text" value={profile.name} readOnly />
              </div>
              <div className="form-group">
                <label>E-Mail</label>
                <input type="email" value={profile.email} readOnly />
              </div>
              <div className="form-group">
                <label>Roles</label>
                <div className="role-badges">
                  {profile.role && profile.role.length > 0 ? (
                    profile.role.map((role) => (
                      <span key={role.id} className="role-badge">{role.name}</span>
                    ))
                  ) : (
                    <span className="muted">No roles assigned</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default UserProfilePage;

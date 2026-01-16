import React, { Profiler, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import './UserProfilePage.css';
import avatarPlaceholder from '../../assets/DefaultAvatar.webp';
import { useStateContext } from '../../Contexts/ContextProvider';
import { getUserData, avatarBufferToDataUrl } from '../../features/users/usersApi';
import { getAllRoles, assignRoleToUser, removeRoleFromUser } from '../../api/roles';
import type { Role } from '../../api/roles';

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
    const { token, user: currentUser } = useStateContext();
    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [avatarSrc, setAvatarSrc] = useState<string>(avatarPlaceholder);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [allRoles, setAllRoles] = useState<Role[]>([]);
    const [isAdmin, setIsAdmin] = useState(false);
    const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
    const [isEditing, setIsEditing] = useState(false);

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

    useEffect(() => {
        const checkAdminAndFetchRoles = async () => {
            if (!currentUser?.id) return;

            try {
                // Fetch current user's full data to check roles
                const currentUserData = await getUserData(currentUser.id, token);
                const hasAdminRole = (currentUserData.role || []).some(
                    (r) => r.name?.toLowerCase() === 'admin'
                );
                setIsAdmin(hasAdminRole);

                // If admin, fetch all available roles
                if (hasAdminRole) {
                    const roles = await getAllRoles(token);
                    setAllRoles(roles);
                }
            } catch (err) {
                console.error('Failed to check admin status or fetch roles:', err);
            }
        };

        checkAdminAndFetchRoles();
    }, [currentUser, token]);
    const handleEdit = () => {
        setIsEditing(true);
    };
    const handleSave = () => {
        
        setIsEditing(false);
    };

    const handleAssignRole = async () => {
        if (!selectedRoleId || !profile || !token) return;

        try {
            await assignRoleToUser(profile.id, selectedRoleId, token);
            // Refresh profile data
            const updatedData = await getUserData(profile.id, token);
            setProfile(updatedData as ProfileData);
            setSelectedRoleId(null);
            alert('Role assigned successfully');
        } catch (err: any) {
            alert(err.message || 'Failed to assign role. You may not have permission.');
        }
    };

    const handleRemoveRole = async (roleId: number) => {
        if (!profile || !token) return;

        const confirmed = window.confirm('Are you sure you want to remove this role?');
        if (!confirmed) return;

        try {
            await removeRoleFromUser(profile.id, roleId, token);
            // Refresh profile data
            const updatedData = await getUserData(profile.id, token);
            setProfile(updatedData as ProfileData);
            alert('Role removed successfully');
        } catch (err: any) {
            alert(err.message || 'Failed to remove role. You may not have permission.');
        }
    };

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
                <h2 className="section-title">{profile.name}'s Profile</h2>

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
                                            <span key={role.id} className="role-badge">
                                                {role.name}
                                                {isEditing && (
                                                    <button
                                                        className="role-remove-btn"
                                                        onClick={() => handleRemoveRole(role.id)}
                                                        title="Remove role"
                                                    >
                                                        ×
                                                    </button>
                                                )}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="muted">No roles assigned</span>
                                    )}
                                </div>
                            </div>
                            {isAdmin && !isEditing && <div className="action-buttons">
                                <button className="save-button" onClick={handleEdit}>
                                    Edit
                                </button>
                            </div>}
                            {isEditing && <div className="action-buttons">
                                <button className="save-button" onClick={handleSave}>
                                    Save
                                </button>
                            </div>}
                        </div>
                    </div>
                </section>

                {isEditing && (
                    <>
                        <hr className="divider" />
                        <section className="info-section">
                            <h3 className="section-subtitle">Admin: Manage Roles</h3>
                            <div className="role-management">
                                <div className="form-group">
                                    <label>Assign Role</label>
                                    <div className="role-assign-controls">
                                        <select
                                            value={selectedRoleId || ''}
                                            onChange={(e) => setSelectedRoleId(Number(e.target.value))}
                                            className="role-select"
                                        >
                                            <option value="">Select a role...</option>
                                            {allRoles
                                                .filter(
                                                    (r) =>
                                                        !(profile?.role || []).some((pr) => pr.id === r.id)
                                                )
                                                .map((role) => (
                                                    <option key={role.id} value={role.id}>
                                                        {role.name}
                                                    </option>
                                                ))}
                                        </select>
                                        <button
                                            className="save-button"
                                            onClick={handleAssignRole}
                                            disabled={!selectedRoleId}
                                        >
                                            Assign
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </>
                )}
            </div>
        </div>
    );
};

export default UserProfilePage;

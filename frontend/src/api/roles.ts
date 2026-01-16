import { API_URL } from '../features/utils';

export interface Role {
  id: number;
  name: string;
}

/**
 * Fetch all roles from the database
 */
export async function getAllRoles(token?: string | null): Promise<Role[]> {
  try {
    const headers: any = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/roles`, {
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to fetch roles');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching roles:', error);
    throw error;
  }
}

/**
 * Assign a role to a user
 */
export async function assignRoleToUser(
  userId: number,
  roleId: number,
  token: string | null
): Promise<any> {
  try {
    const headers: any = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/users/${userId}/roles/${roleId}`, {
      method: 'POST',
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Failed to assign role');
    }

    return await response.json();
  } catch (error) {
    console.error('Error assigning role:', error);
    throw error;
  }
}

/**
 * Remove a role from a user
 */
export async function removeRoleFromUser(
  userId: number,
  roleId: number,
  token: string | null
): Promise<any> {
  try {
    const headers: any = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/users/${userId}/roles/${roleId}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Failed to remove role');
    }

    return await response.json();
  } catch (error) {
    console.error('Error removing role:', error);
    throw error;
  }
}

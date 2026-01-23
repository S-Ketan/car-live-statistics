import { API_URL } from "../utils";

export interface UserData {
  id: number;
  name: string;
  email: string;
  avatar: string | null;
  role?: { id: number; name: string }[];
}

interface UpdateUserDto {
  name?: string;
  email?: string;
  password?: string;
  avatar?: string | null;
}

/**
 * Fetch user data by ID
 */
export async function getUserData(
  userId: number,
  token?: string | null,
  controller?: AbortController
): Promise<UserData> {
  try {
    const headers: any = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/users/${userId}`, {
      headers,
      signal: controller?.signal,
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user data');
    }

    return await response.json();
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw error;
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: number,
  updateData: UpdateUserDto,
  token?: string | null,
  controller?: AbortController
): Promise<UserData> {
  try {
    const headers: any = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(updateData),
      signal: controller?.signal,
    });

    if (!response.ok) {
      throw new Error('Failed to update profile');
    }

    return await response.json();
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw error;
  }
}

/**
 * Delete user account
 */
export async function deleteUserAccount(
  userId: number,
  token?: string | null,
  controller?: AbortController
): Promise<void> {
  try {
    const headers: any = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'DELETE',
      headers,
      signal: controller?.signal,
    });

    if (!response.ok) {
      throw new Error('Failed to delete account');
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw error;
  }
}

/**
 * Convert File to Base64 string
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Convert avatar buffer to base64 data URL
 */
export function avatarBufferToDataUrl(avatarBuffer: any): string {
  try {
    let uint8Array: Uint8Array;
    
    if (Array.isArray(avatarBuffer)) {
      uint8Array = new Uint8Array(avatarBuffer);
    } else if (avatarBuffer?.data && Array.isArray(avatarBuffer.data)) {
      uint8Array = new Uint8Array(avatarBuffer.data);
    } else if (avatarBuffer instanceof Uint8Array) {
      uint8Array = avatarBuffer;
    } else if (typeof avatarBuffer === 'object' && avatarBuffer !== null) {
      // Handle object with numeric keys like {0: 255, 1: 216, ...}
      const keys = Object.keys(avatarBuffer);
      const length = Math.max(...keys.map(k => parseInt(k))) + 1;
      uint8Array = new Uint8Array(length);
      for (let i = 0; i < length; i++) {
        uint8Array[i] = avatarBuffer[i];
      }
    } else {
      throw new Error('Invalid avatar buffer format');
    }
    
    const binaryString = String.fromCharCode(...uint8Array);
    const base64 = btoa(binaryString);
    return `data:image/jpeg;base64,${base64}`;
  } catch (e) {
    console.error('Failed to convert avatar buffer:', e);
    throw e;
  }
}

export async function getUsers(token?: string, controller?: AbortController): Promise<UserData[]> {
  try {
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/users/`, {
      headers,
      signal: controller?.signal,
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user data');
    }

    return await response.json();
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return [];
    }
    throw error;
  }
}

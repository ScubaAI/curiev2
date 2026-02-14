import { NextRequest, NextResponse } from 'next/server';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'DOCTOR' | 'PATIENT' | 'ADMIN';
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
  lastLogin?: string;
}

interface SystemStats {
  totalUsers: number;
  totalDoctors: number;
  totalPatients: number;
  activeUsers: number;
  pendingInvites: number;
  systemHealth: 'healthy' | 'degraded' | 'down';
}

// TODO: Replace with actual database
const mockUsers: User[] = [
  {
    id: '1',
    name: 'Dr. María García',
    email: 'maria.garcia@curiev2.com',
    role: 'DOCTOR',
    status: 'active',
    createdAt: '2024-01-15T10:00:00Z',
    lastLogin: '2024-02-12T10:30:00Z',
  },
  {
    id: '2',
    name: 'Juan Rodríguez',
    email: 'juan.rodriguez@email.com',
    role: 'PATIENT',
    status: 'active',
    createdAt: '2024-01-20T14:00:00Z',
    lastLogin: '2024-02-11T15:45:00Z',
  },
  {
    id: '3',
    name: 'Admin User',
    email: 'admin@curiev2.com',
    role: 'ADMIN',
    status: 'active',
    createdAt: '2024-01-01T08:00:00Z',
    lastLogin: '2024-02-12T08:00:00Z',
  },
  {
    id: '4',
    name: 'Dr. Carlos López',
    email: 'carlos.lopez@curiev2.com',
    role: 'DOCTOR',
    status: 'active',
    createdAt: '2024-01-18T14:00:00Z',
    lastLogin: '2024-02-12T09:00:00Z',
  },
  {
    id: '5',
    name: 'Ana Martínez',
    email: 'ana.martinez@email.com',
    role: 'PATIENT',
    status: 'inactive',
    createdAt: '2024-01-22T09:00:00Z',
    lastLogin: '2024-02-01T11:00:00Z',
  },
  {
    id: '6',
    name: 'Roberto Sánchez',
    email: 'roberto.sanchez@email.com',
    role: 'PATIENT',
    status: 'pending',
    createdAt: '2024-02-10T16:00:00Z',
  },
];

// Helper function to check authentication and admin role
async function checkAdminAuth(request: NextRequest) {
  const sessionToken = request.cookies.get('session')?.value;
  if (!sessionToken) {
    return null;
  }
  // TODO: Implement actual session validation
  // For now, return a mock admin user
  return {
    id: '3',
    email: 'admin@curiev2.com',
    name: 'Admin User',
    role: 'ADMIN',
  };
}

// GET - Get admin data (users list and system stats)
export async function GET(request: NextRequest) {
  try {
    const user = await checkAdminAuth(request);

    if (!user) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Only admins can access this endpoint
    if (user.role !== 'ADMIN') {
      return NextResponse.json(
        { message: 'Not authorized. Admin access required.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const includeStats = searchParams.get('stats') === 'true';
    const role = searchParams.get('role');
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    // Filter users
    let filteredUsers = mockUsers;

    if (role) {
      filteredUsers = filteredUsers.filter((u) => u.role === role);
    }

    if (status) {
      filteredUsers = filteredUsers.filter((u) => u.status === status);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filteredUsers = filteredUsers.filter(
        (u) =>
          u.name.toLowerCase().includes(searchLower) ||
          u.email.toLowerCase().includes(searchLower)
      );
    }

    // Build response
    const response: {
      users: User[];
      total: number;
      stats?: SystemStats;
    } = {
      users: filteredUsers,
      total: filteredUsers.length,
    };

    // Include system stats if requested
    if (includeStats) {
      response.stats = {
        totalUsers: mockUsers.length,
        totalDoctors: mockUsers.filter((u) => u.role === 'DOCTOR').length,
        totalPatients: mockUsers.filter((u) => u.role === 'PATIENT').length,
        activeUsers: mockUsers.filter((u) => u.status === 'active').length,
        pendingInvites: mockUsers.filter((u) => u.status === 'pending').length,
        systemHealth: 'healthy',
      };
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('Get admin data error:', error);
    return NextResponse.json(
      { message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

// POST - Admin actions (update user status, etc.)
export async function POST(request: NextRequest) {
  try {
    const user = await checkAdminAuth(request);

    if (!user) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Only admins can perform admin actions
    if (user.role !== 'ADMIN') {
      return NextResponse.json(
        { message: 'Not authorized. Admin access required.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { action, targetUserId, data } = body;

    // Validate action
    if (!action || !targetUserId) {
      return NextResponse.json(
        { message: 'Action and target user ID are required' },
        { status: 400 }
      );
    }

    // Find target user
    const targetUser = mockUsers.find((u) => u.id === targetUserId);
    if (!targetUser) {
      return NextResponse.json(
        { message: 'Target user not found' },
        { status: 404 }
      );
    }

    // Perform action
    switch (action) {
      case 'updateStatus':
        if (!data?.status) {
          return NextResponse.json(
            { message: 'Status is required for updateStatus action' },
            { status: 400 }
          );
        }
        targetUser.status = data.status;
        break;

      case 'updateRole':
        if (!data?.role) {
          return NextResponse.json(
            { message: 'Role is required for updateRole action' },
            { status: 400 }
          );
        }
        targetUser.role = data.role;
        break;

      case 'deleteUser':
        // In production, this would delete from database
        const index = mockUsers.findIndex((u) => u.id === targetUserId);
        if (index > -1) {
          mockUsers.splice(index, 1);
        }
        return NextResponse.json({
          message: 'User deleted successfully',
        });

      default:
        return NextResponse.json(
          { message: 'Invalid action' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      message: 'Action completed successfully',
      user: targetUser,
    });
  } catch (error) {
    console.error('Admin action error:', error);
    return NextResponse.json(
      { message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
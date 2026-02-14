import { NextRequest, NextResponse } from 'next/server';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'DOCTOR' | 'PATIENT' | 'ADMIN';
}

// TODO: Replace with actual session/JWT validation
const mockUsers: Record<string, User> = {
  'mock-session-1': {
    id: '1',
    email: 'doctor@curiev2.com',
    name: 'Dr. María García',
    role: 'DOCTOR',
  },
  'mock-session-2': {
    id: '2',
    email: 'patient@email.com',
    name: 'Juan Rodríguez',
    role: 'PATIENT',
  },
  'mock-session-3': {
    id: '3',
    email: 'admin@curiev2.com',
    name: 'Admin User',
    role: 'ADMIN',
  },
};

export async function GET(request: NextRequest) {
  try {
    // Get session token from cookie
    const sessionToken = request.cookies.get('session')?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    // TODO: Implement actual session/JWT validation
    // 1. Verify JWT signature
    // 2. Check if session exists in database
    // 3. Check if session is expired

    // Mock session validation - find user by session token
    // In production, this would decode the JWT or look up the session in a database
    const user = mockUsers[sessionToken.split('-').slice(0, 3).join('-')];

    if (!user) {
      return NextResponse.json(
        { message: 'Invalid session' },
        { status: 401 }
      );
    }

    // Return current user data
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Auth check error:', error);
    return NextResponse.json(
      { message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
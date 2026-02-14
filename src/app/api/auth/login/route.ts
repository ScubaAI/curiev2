import { NextRequest, NextResponse } from 'next/server';

interface LoginRequest {
  email: string;
  password: string;
}

interface User {
  id: string;
  email: string;
  name: string;
  role: 'DOCTOR' | 'PATIENT' | 'ADMIN';
}

// TODO: Replace with actual database lookup and password verification
const mockUsers: User[] = [
  {
    id: '1',
    email: 'doctor@curiev2.com',
    name: 'Dr. María García',
    role: 'DOCTOR',
  },
  {
    id: '2',
    email: 'patient@email.com',
    name: 'Juan Rodríguez',
    role: 'PATIENT',
  },
  {
    id: '3',
    email: 'admin@curiev2.com',
    name: 'Admin User',
    role: 'ADMIN',
  },
];

export async function POST(request: NextRequest) {
  try {
    const body: LoginRequest = await request.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    // TODO: Implement actual authentication logic
    // 1. Look up user in database
    // 2. Verify password hash
    // 3. Create session/JWT token

    // Mock authentication - find user by email
    const user = mockUsers.find((u) => u.email === email);

    if (!user) {
      return NextResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // TODO: In production, verify password hash
    // For demo purposes, accept any password
    if (password.length < 6) {
      return NextResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // TODO: Create actual session/JWT token
    // const session = await createSession(user);
    // const token = await generateJWT(user);

    // Mock session token
    const sessionToken = `mock-session-${user.id}-${Date.now()}`;

    // Create response with user data
    const response = NextResponse.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    // Set session cookie
    // TODO: Use secure cookie settings in production
    response.cookies.set('session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
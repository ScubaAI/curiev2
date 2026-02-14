import { NextRequest, NextResponse } from 'next/server';

interface Doctor {
  id: string;
  name: string;
  email: string;
  phone?: string;
  specialization?: string;
  licenseNumber?: string;
  status: 'active' | 'inactive' | 'pending';
  patientCount: number;
  createdAt: string;
  updatedAt: string;
}

// TODO: Replace with actual database
const mockDoctors: Doctor[] = [
  {
    id: '1',
    name: 'Dr. María García',
    email: 'maria.garcia@curiev2.com',
    phone: '+1 (555) 111-2222',
    specialization: 'Cardiology',
    licenseNumber: 'MD-12345',
    status: 'active',
    patientCount: 24,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-02-12T10:30:00Z',
  },
  {
    id: '2',
    name: 'Dr. Carlos López',
    email: 'carlos.lopez@curiev2.com',
    phone: '+1 (555) 222-3333',
    specialization: 'General Practice',
    licenseNumber: 'MD-67890',
    status: 'active',
    patientCount: 18,
    createdAt: '2024-01-18T14:00:00Z',
    updatedAt: '2024-02-11T15:45:00Z',
  },
  {
    id: '3',
    name: 'Dr. Ana Martínez',
    email: 'ana.martinez@curiev2.com',
    phone: '+1 (555) 333-4444',
    specialization: 'Endocrinology',
    licenseNumber: 'MD-11111',
    status: 'inactive',
    patientCount: 0,
    createdAt: '2024-01-22T09:00:00Z',
    updatedAt: '2024-02-01T11:00:00Z',
  },
];

// Helper function to check authentication
async function checkAuth(request: NextRequest) {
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

// GET - List doctors
export async function GET(request: NextRequest) {
  try {
    const user = await checkAuth(request);

    if (!user) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    // TODO: Implement actual database query
    // All authenticated users can list doctors (for selection purposes)

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let doctors = mockDoctors;

    // Filter by status if provided
    if (status) {
      doctors = doctors.filter((d) => d.status === status);
    }

    // Search by name, email, or specialization if provided
    if (search) {
      const searchLower = search.toLowerCase();
      doctors = doctors.filter(
        (d) =>
          d.name.toLowerCase().includes(searchLower) ||
          d.email.toLowerCase().includes(searchLower) ||
          d.specialization?.toLowerCase().includes(searchLower)
      );
    }

    // Remove sensitive information for non-admin users
    const sanitizedDoctors = doctors.map((d) => ({
      id: d.id,
      name: d.name,
      email: d.email,
      specialization: d.specialization,
      status: d.status,
      patientCount: d.patientCount,
    }));

    return NextResponse.json({
      doctors: sanitizedDoctors,
      total: doctors.length,
    });
  } catch (error) {
    console.error('Get doctors error:', error);
    return NextResponse.json(
      { message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

// POST - Create new doctor
export async function POST(request: NextRequest) {
  try {
    const user = await checkAuth(request);

    if (!user) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Only admins can create doctors
    if (user.role !== 'ADMIN') {
      return NextResponse.json(
        { message: 'Not authorized to create doctors' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      name,
      email,
      phone,
      specialization,
      licenseNumber,
    } = body;

    // Validate required fields
    if (!name || !email) {
      return NextResponse.json(
        { message: 'Name and email are required' },
        { status: 400 }
      );
    }

    // Check if doctor with email already exists
    const existingDoctor = mockDoctors.find((d) => d.email === email);
    if (existingDoctor) {
      return NextResponse.json(
        { message: 'Doctor with this email already exists' },
        { status: 409 }
      );
    }

    // TODO: Implement actual database insertion
    const newDoctor: Doctor = {
      id: `${Date.now()}`,
      name,
      email,
      phone,
      specialization,
      licenseNumber,
      status: 'pending',
      patientCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Add to mock database
    mockDoctors.push(newDoctor);

    return NextResponse.json({
      message: 'Doctor created successfully',
      doctor: newDoctor,
    }, { status: 201 });
  } catch (error) {
    console.error('Create doctor error:', error);
    return NextResponse.json(
      { message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
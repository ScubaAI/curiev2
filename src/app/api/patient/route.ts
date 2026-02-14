import { NextRequest, NextResponse } from 'next/server';

interface Patient {
  id: string;
  name: string;
  email: string;
  phone?: string;
  dateOfBirth: string;
  gender: string;
  bloodType?: string;
  status: 'active' | 'inactive' | 'pending';
  doctorId: string;
  createdAt: string;
  updatedAt: string;
}

// TODO: Replace with actual database
const mockPatients: Patient[] = [
  {
    id: 'p1',
    name: 'María García',
    email: 'maria.garcia@email.com',
    phone: '+1 (555) 123-4567',
    dateOfBirth: '1985-03-15',
    gender: 'Female',
    bloodType: 'A+',
    status: 'active',
    doctorId: '1',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-02-12T10:30:00Z',
  },
  {
    id: 'p2',
    name: 'Juan Rodríguez',
    email: 'juan.rodriguez@email.com',
    phone: '+1 (555) 234-5678',
    dateOfBirth: '1978-07-22',
    gender: 'Male',
    bloodType: 'O+',
    status: 'active',
    doctorId: '1',
    createdAt: '2024-01-20T14:00:00Z',
    updatedAt: '2024-02-11T15:45:00Z',
  },
  {
    id: 'p3',
    name: 'Ana Martínez',
    email: 'ana.martinez@email.com',
    dateOfBirth: '1990-11-08',
    gender: 'Female',
    status: 'inactive',
    doctorId: '1',
    createdAt: '2024-01-22T09:00:00Z',
    updatedAt: '2024-02-01T11:00:00Z',
  },
  {
    id: 'p4',
    name: 'Carlos López',
    email: 'carlos.lopez@email.com',
    dateOfBirth: '1982-05-30',
    gender: 'Male',
    status: 'pending',
    doctorId: '1',
    createdAt: '2024-02-10T16:00:00Z',
    updatedAt: '2024-02-10T16:00:00Z',
  },
];

// Helper function to check authentication
async function checkAuth(request: NextRequest) {
  const sessionToken = request.cookies.get('session')?.value;
  if (!sessionToken) {
    return null;
  }
  // TODO: Implement actual session validation
  // For now, return a mock user
  return {
    id: '1',
    email: 'doctor@curiev2.com',
    name: 'Dr. María García',
    role: 'DOCTOR',
  };
}

// GET - List patients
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
    // Filter patients based on user role:
    // - DOCTOR: only their assigned patients
    // - ADMIN: all patients
    // - PATIENT: only themselves

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let patients = mockPatients;

    // Filter by doctor if user is a doctor
    if (user.role === 'DOCTOR') {
      patients = patients.filter((p) => p.doctorId === user.id);
    }

    // Filter by status if provided
    if (status) {
      patients = patients.filter((p) => p.status === status);
    }

    // Search by name or email if provided
    if (search) {
      const searchLower = search.toLowerCase();
      patients = patients.filter(
        (p) =>
          p.name.toLowerCase().includes(searchLower) ||
          p.email.toLowerCase().includes(searchLower)
      );
    }

    return NextResponse.json({
      patients,
      total: patients.length,
    });
  } catch (error) {
    console.error('Get patients error:', error);
    return NextResponse.json(
      { message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

// POST - Create new patient
export async function POST(request: NextRequest) {
  try {
    const user = await checkAuth(request);

    if (!user) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Only doctors and admins can create patients
    if (user.role !== 'DOCTOR' && user.role !== 'ADMIN') {
      return NextResponse.json(
        { message: 'Not authorized to create patients' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      name,
      email,
      phone,
      dateOfBirth,
      gender,
      bloodType,
    } = body;

    // Validate required fields
    if (!name || !email || !dateOfBirth || !gender) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if patient with email already exists
    const existingPatient = mockPatients.find((p) => p.email === email);
    if (existingPatient) {
      return NextResponse.json(
        { message: 'Patient with this email already exists' },
        { status: 409 }
      );
    }

    // TODO: Implement actual database insertion
    const newPatient: Patient = {
      id: `p${Date.now()}`,
      name,
      email,
      phone,
      dateOfBirth,
      gender,
      bloodType,
      status: 'active',
      doctorId: user.role === 'DOCTOR' ? user.id : body.doctorId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Add to mock database
    mockPatients.push(newPatient);

    return NextResponse.json({
      message: 'Patient created successfully',
      patient: newPatient,
    }, { status: 201 });
  } catch (error) {
    console.error('Create patient error:', error);
    return NextResponse.json(
      { message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
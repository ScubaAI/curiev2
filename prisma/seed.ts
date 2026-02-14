/**
 * Prisma Seed Script for CurieV2
 * 
 * Run with: npx tsx prisma/seed.ts
 * 
 * This script creates test data for development and testing purposes.
 * DO NOT use in production without modification.
 */

import { PrismaClient, Role, Gender, MeasurementType, ProtocolStatus, InviteStatus, SessionStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Configuration
const SALT_ROUNDS = 12;
const TEST_PASSWORD = 'TestPassword123!';

// ============================================
// HELPER FUNCTIONS
// ============================================

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals: number = 2): string {
  const num = Math.random() * (max - min) + min;
  return num.toFixed(decimals);
}

// ============================================
// SEED DATA
// ============================================

async function createAdminUsers() {
  console.log('👤 Creating admin users...');
  
  const admins = [
    {
      email: 'admin@curiev2.com',
      name: 'System Administrator',
      role: Role.ADMIN,
    },
    {
      email: 'admin2@curiev2.com',
      name: 'Secondary Administrator',
      role: Role.ADMIN,
    },
  ];

  const createdAdmins = [];
  
  for (const admin of admins) {
    const passwordHash = await hashPassword(TEST_PASSWORD);
    
    const user = await prisma.user.upsert({
      where: { email: admin.email },
      update: {},
      create: {
        email: admin.email,
        name: admin.name,
        passwordHash,
        role: admin.role,
        emailVerified: new Date(),
        isActive: true,
      },
    });
    
    createdAdmins.push(user);
    console.log(`   ✓ Created admin: ${admin.email}`);
  }
  
  return createdAdmins;
}

async function createDoctors() {
  console.log('👨‍⚕️ Creating doctors...');
  
  const doctorsData = [
    {
      email: 'dr.martinez@curiev2.com',
      name: 'Dr. Carlos Martinez',
      specialization: 'Cardiology',
      institution: 'National Medical Center',
      licenseNumber: 'LIC-2024-001',
      yearsOfExperience: 15,
      bio: 'Board-certified cardiologist with expertise in preventive cardiology and heart failure management.',
      phone: '+1-555-0101',
    },
    {
      email: 'dr.garcia@curiev2.com',
      name: 'Dr. Maria Garcia',
      specialization: 'Endocrinology',
      institution: 'City General Hospital',
      licenseNumber: 'LIC-2024-002',
      yearsOfExperience: 10,
      bio: 'Specialized in diabetes management and metabolic disorders.',
      phone: '+1-555-0102',
    },
    {
      email: 'dr.lopez@curiev2.com',
      name: 'Dr. Ana Lopez',
      specialization: 'General Practice',
      institution: 'Community Health Clinic',
      licenseNumber: 'LIC-2024-003',
      yearsOfExperience: 8,
      bio: 'Primary care physician focused on holistic patient care.',
      phone: '+1-555-0103',
    },
    {
      email: 'dr.thompson@curiev2.com',
      name: 'Dr. James Thompson',
      specialization: 'Nephrology',
      institution: 'Renal Care Institute',
      licenseNumber: 'LIC-2024-004',
      yearsOfExperience: 20,
      bio: 'Expert in chronic kidney disease and dialysis management.',
      phone: '+1-555-0104',
    },
  ];

  const createdDoctors = [];
  
  for (const doctorData of doctorsData) {
    const passwordHash = await hashPassword(TEST_PASSWORD);
    
    const user = await prisma.user.upsert({
      where: { email: doctorData.email },
      update: {},
      create: {
        email: doctorData.email,
        name: doctorData.name,
        passwordHash,
        role: Role.DOCTOR,
        emailVerified: new Date(),
        isActive: true,
        doctor: {
          create: {
            specialization: doctorData.specialization,
            institution: doctorData.institution,
            licenseNumber: doctorData.licenseNumber,
            yearsOfExperience: doctorData.yearsOfExperience,
            bio: doctorData.bio,
            phone: doctorData.phone,
            isAvailable: true,
            consultationFee: 150.00,
          },
        },
      },
      include: { doctor: true },
    });
    
    createdDoctors.push(user);
    console.log(`   ✓ Created doctor: ${doctorData.email}`);
  }
  
  return createdDoctors;
}

async function createPatients() {
  console.log('🏥 Creating patients...');
  
  const patientsData = [
    {
      email: 'john.doe@patient.com',
      name: 'John Doe',
      dateOfBirth: new Date('1985-03-15'),
      gender: Gender.MALE,
      bloodType: 'A+',
      phone: '+1-555-0201',
      address: '123 Main Street, New York, NY 10001',
      emergencyContact: 'Jane Doe (Wife): +1-555-0202',
      allergies: 'Penicillin, Shellfish',
      currentMedications: 'Lisinopril 10mg daily, Metformin 500mg twice daily',
      medicalHistory: 'Type 2 Diabetes, Hypertension',
      insuranceProvider: 'BlueCross BlueShield',
      insuranceNumber: 'INS-001-BCBS',
    },
    {
      email: 'jane.smith@patient.com',
      name: 'Jane Smith',
      dateOfBirth: new Date('1990-07-22'),
      gender: Gender.FEMALE,
      bloodType: 'O-',
      phone: '+1-555-0203',
      address: '456 Oak Avenue, Los Angeles, CA 90001',
      emergencyContact: 'Robert Smith (Husband): +1-555-0204',
      allergies: 'None known',
      currentMedications: 'Levothyroxine 50mcg daily',
      medicalHistory: 'Hypothyroidism',
      insuranceProvider: 'Aetna',
      insuranceNumber: 'INS-002-AET',
    },
    {
      email: 'michael.johnson@patient.com',
      name: 'Michael Johnson',
      dateOfBirth: new Date('1978-11-08'),
      gender: Gender.MALE,
      bloodType: 'B+',
      phone: '+1-555-0205',
      address: '789 Pine Road, Chicago, IL 60601',
      emergencyContact: 'Sarah Johnson (Sister): +1-555-0206',
      allergies: 'Aspirin',
      currentMedications: 'Amlodipine 5mg daily, Atorvastatin 20mg daily',
      medicalHistory: 'Hypertension, High Cholesterol, Family history of heart disease',
      insuranceProvider: 'UnitedHealthcare',
      insuranceNumber: 'INS-003-UHC',
    },
    {
      email: 'emily.williams@patient.com',
      name: 'Emily Williams',
      dateOfBirth: new Date('1995-04-30'),
      gender: Gender.FEMALE,
      bloodType: 'AB+',
      phone: '+1-555-0207',
      address: '321 Elm Street, Houston, TX 77001',
      emergencyContact: 'David Williams (Father): +1-555-0208',
      allergies: 'Latex, Sulfa drugs',
      currentMedications: 'None',
      medicalHistory: 'Asthma (childhood), Appendectomy (2015)',
      insuranceProvider: 'Cigna',
      insuranceNumber: 'INS-004-CIG',
    },
    {
      email: 'robert.brown@patient.com',
      name: 'Robert Brown',
      dateOfBirth: new Date('1965-09-12'),
      gender: Gender.MALE,
      bloodType: 'O+',
      phone: '+1-555-0209',
      address: '654 Maple Drive, Phoenix, AZ 85001',
      emergencyContact: 'Mary Brown (Wife): +1-555-0210',
      allergies: 'None known',
      currentMedications: 'Metoprolol 50mg twice daily, Furosemide 40mg daily, Insulin Glargine 20 units daily',
      medicalHistory: 'Chronic Kidney Disease Stage 3, Heart Failure (EF 35%), Type 2 Diabetes',
      insuranceProvider: 'Medicare',
      insuranceNumber: 'INS-005-MED',
    },
  ];

  const createdPatients = [];
  
  for (const patientData of patientsData) {
    const passwordHash = await hashPassword(TEST_PASSWORD);
    
    const user = await prisma.user.upsert({
      where: { email: patientData.email },
      update: {},
      create: {
        email: patientData.email,
        name: patientData.name,
        passwordHash,
        role: Role.PATIENT,
        emailVerified: new Date(),
        isActive: true,
        patient: {
          create: {
            dateOfBirth: patientData.dateOfBirth,
            gender: patientData.gender,
            bloodType: patientData.bloodType,
            phone: patientData.phone,
            address: patientData.address,
            emergencyContact: patientData.emergencyContact,
            allergies: patientData.allergies,
            currentMedications: patientData.currentMedications,
            medicalHistory: patientData.medicalHistory,
            insuranceProvider: patientData.insuranceProvider,
            insuranceNumber: patientData.insuranceNumber,
            preferredLanguage: 'en',
            timezone: 'America/New_York',
          },
        },
      },
      include: { patient: true },
    });
    
    createdPatients.push(user);
    console.log(`   ✓ Created patient: ${patientData.email}`);
  }
  
  return createdPatients;
}

async function createDoctorPatientRelationships(doctors: any[], patients: any[]) {
  console.log('🔗 Creating doctor-patient relationships...');
  
  // Get doctor IDs (users with doctor relation)
  const doctorIds = doctors
    .filter(d => d.doctor)
    .map(d => d.doctor!.id);
  
  // Get patient IDs (users with patient relation)
  const patientIds = patients
    .filter(p => p.patient)
    .map(p => p.patient!.id);
  
  // Create relationships
  const relationships = [
    { doctorIndex: 0, patientIndex: 0 }, // Dr. Martinez -> John Doe
    { doctorIndex: 0, patientIndex: 2 }, // Dr. Martinez -> Michael Johnson
    { doctorIndex: 1, patientIndex: 0 }, // Dr. Garcia -> John Doe (diabetes specialist)
    { doctorIndex: 1, patientIndex: 1 }, // Dr. Garcia -> Jane Smith
    { doctorIndex: 2, patientIndex: 1 }, // Dr. Lopez -> Jane Smith (primary care)
    { doctorIndex: 2, patientIndex: 3 }, // Dr. Lopez -> Emily Williams
    { doctorIndex: 3, patientIndex: 4 }, // Dr. Thompson -> Robert Brown (nephrologist)
    { doctorIndex: 0, patientIndex: 4 }, // Dr. Martinez -> Robert Brown (cardiologist)
  ];

  for (const rel of relationships) {
    const doctorId = doctorIds[rel.doctorIndex];
    const patientId = patientIds[rel.patientIndex];
    
    if (!doctorId || !patientId) continue;
    
    await prisma.doctorPatient.upsert({
      where: {
        doctorId_patientId: {
          doctorId,
          patientId,
        },
      },
      update: {},
      create: {
        doctorId,
        patientId,
        isActive: true,
        notes: `Established care relationship for comprehensive health management.`,
        canViewMeasurements: true,
        canViewProtocols: true,
        canEditProtocols: true,
      },
    });
    
    console.log(`   ✓ Created relationship: Doctor[${rel.doctorIndex}] -> Patient[${rel.patientIndex}]`);
  }
}

async function createMeasurements(patients: any[]) {
  console.log('📊 Creating measurements...');
  
  const patientIds = patients
    .filter(p => p.patient)
    .map(p => p.patient!.id);

  // Generate measurements for the past 30 days
  const measurements = [];
  const now = new Date();
  
  for (const patientId of patientIds) {
    // Blood Pressure measurements (every 2 days)
    for (let i = 0; i < 15; i++) {
      const measuredAt = new Date(now);
      measuredAt.setDate(measuredAt.getDate() - (i * 2));
      
      measurements.push({
        patientId,
        type: MeasurementType.BLOOD_PRESSURE,
        value: `${randomInt(110, 140)}/${randomInt(70, 90)}`,
        unit: 'mmHg',
        systolic: randomInt(110, 140).toString(),
        diastolic: randomInt(70, 90).toString(),
        measuredAt,
        source: 'Home Monitor',
        isManualEntry: false,
        isValidated: i < 5, // First 5 are validated
      });
    }
    
    // Heart Rate measurements (daily)
    for (let i = 0; i < 30; i++) {
      const measuredAt = new Date(now);
      measuredAt.setDate(measuredAt.getDate() - i);
      
      measurements.push({
        patientId,
        type: MeasurementType.HEART_RATE,
        value: randomInt(60, 100).toString(),
        unit: 'bpm',
        measuredAt,
        source: 'Smart Watch',
        isManualEntry: false,
        isValidated: true,
      });
    }
    
    // Weight measurements (weekly)
    for (let i = 0; i < 4; i++) {
      const measuredAt = new Date(now);
      measuredAt.setDate(measuredAt.getDate() - (i * 7));
      
      measurements.push({
        patientId,
        type: MeasurementType.WEIGHT,
        value: randomFloat(65, 95, 1),
        unit: 'kg',
        measuredAt,
        source: 'Digital Scale',
        isManualEntry: false,
        isValidated: true,
      });
    }
    
    // Blood Glucose (for diabetic patients - twice daily)
    for (let i = 0; i < 60; i++) {
      const measuredAt = new Date(now);
      measuredAt.setDate(measuredAt.getDate() - Math.floor(i / 2));
      measuredAt.setHours(i % 2 === 0 ? 8 : 20, 0, 0, 0);
      
      measurements.push({
        patientId,
        type: MeasurementType.BLOOD_GLUCOSE,
        value: randomInt(80, 180).toString(),
        unit: 'mg/dL',
        notes: i % 2 === 0 ? 'Fasting' : 'Post-meal',
        measuredAt,
        source: 'Glucometer',
        isManualEntry: false,
        isValidated: true,
      });
    }
    
    // Oxygen Saturation (random)
    for (let i = 0; i < 10; i++) {
      const measuredAt = new Date(now);
      measuredAt.setDate(measuredAt.getDate() - randomInt(1, 30));
      
      measurements.push({
        patientId,
        type: MeasurementType.OXYGEN_SATURATION,
        value: randomInt(95, 100).toString(),
        unit: '%',
        measuredAt,
        source: 'Pulse Oximeter',
        isManualEntry: false,
        isValidated: true,
      });
    }
  }

  // Batch insert measurements
  const batchSize = 100;
  for (let i = 0; i < measurements.length; i += batchSize) {
    const batch = measurements.slice(i, i + batchSize);
    await prisma.measurement.createMany({
      data: batch,
      skipDuplicates: true,
    });
  }
  
  console.log(`   ✓ Created ${measurements.length} measurements`);
}

async function createProtocols(doctors: any[], patients: any[]) {
  console.log('📋 Creating protocols...');
  
  const doctorIds = doctors
    .filter(d => d.doctor)
    .map(d => d.doctor!.id);
  
  const patientIds = patients
    .filter(p => p.patient)
    .map(p => p.patient!.id);

  const protocolsData = [
    {
      doctorIndex: 0,
      title: 'Cardiac Rehabilitation Program',
      description: 'Comprehensive cardiac rehabilitation program for post-cardiac event recovery and prevention.',
      goals: JSON.stringify([
        { description: 'Reduce blood pressure to below 130/80 mmHg', targetDate: '2024-06-01' },
        { description: 'Achieve target heart rate during exercise', targetDate: '2024-04-15' },
        { description: 'Complete 30 minutes of moderate exercise daily', targetDate: '2024-03-01' },
      ]),
      interventions: JSON.stringify([
        { type: 'exercise', description: 'Supervised cardiac rehabilitation exercises', frequency: '3x per week' },
        { type: 'education', description: 'Heart-healthy lifestyle counseling', frequency: 'Monthly' },
        { type: 'monitoring', description: 'Regular blood pressure and heart rate monitoring', frequency: 'Daily' },
      ]),
      medications: JSON.stringify([
        { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', duration: 'Ongoing' },
        { name: 'Metoprolol', dosage: '50mg', frequency: 'Twice daily', duration: 'Ongoing' },
        { name: 'Aspirin', dosage: '81mg', frequency: 'Once daily', duration: 'Ongoing' },
      ]),
      followUpPlan: JSON.stringify([
        { date: '2024-03-15', type: 'In-person', notes: 'Initial assessment and program orientation' },
        { date: '2024-04-15', type: 'In-person', notes: 'Progress evaluation' },
        { date: '2024-06-01', type: 'In-person', notes: 'Final assessment and program completion' },
      ]),
      durationWeeks: 12,
    },
    {
      doctorIndex: 1,
      title: 'Diabetes Management Protocol',
      description: 'Comprehensive diabetes management program focusing on glycemic control and lifestyle modifications.',
      goals: JSON.stringify([
        { description: 'Achieve HbA1c below 7%', targetDate: '2024-06-01' },
        { description: 'Maintain fasting blood glucose 80-130 mg/dL', targetDate: '2024-04-01' },
        { description: 'Lose 5% body weight', targetDate: '2024-08-01' },
      ]),
      interventions: JSON.stringify([
        { type: 'diet', description: 'Medical nutrition therapy with carbohydrate counting', frequency: 'Daily' },
        { type: 'exercise', description: '150 minutes of moderate aerobic activity per week', frequency: 'Weekly' },
        { type: 'monitoring', description: 'Blood glucose monitoring', frequency: 'Twice daily' },
      ]),
      medications: JSON.stringify([
        { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily with meals', duration: 'Ongoing' },
        { name: 'Sitagliptin', dosage: '100mg', frequency: 'Once daily', duration: 'Ongoing' },
      ]),
      followUpPlan: JSON.stringify([
        { date: '2024-03-01', type: 'Lab work', notes: 'HbA1c, lipid panel, kidney function' },
        { date: '2024-04-01', type: 'Telehealth', notes: 'Review glucose logs and adjust medications' },
        { date: '2024-06-01', type: 'In-person', notes: 'Quarterly diabetes review' },
      ]),
      durationWeeks: 16,
    },
    {
      doctorIndex: 3,
      title: 'CKD Stage 3 Management Protocol',
      description: 'Chronic kidney disease management focusing on slowing progression and managing complications.',
      goals: JSON.stringify([
        { description: 'Maintain eGFR stability', targetDate: '2024-12-01' },
        { description: 'Control blood pressure below 130/80 mmHg', targetDate: '2024-04-01' },
        { description: 'Reduce proteinuria', targetDate: '2024-06-01' },
      ]),
      interventions: JSON.stringify([
        { type: 'diet', description: 'Low sodium, moderate protein diet', frequency: 'Daily' },
        { type: 'monitoring', description: 'Blood pressure monitoring', frequency: 'Twice daily' },
        { type: 'education', description: 'Kidney disease education and lifestyle modification', frequency: 'Monthly' },
      ]),
      medications: JSON.stringify([
        { name: 'Lisinopril', dosage: '20mg', frequency: 'Once daily', duration: 'Ongoing' },
        { name: 'Furosemide', dosage: '40mg', frequency: 'Once daily', duration: 'Ongoing' },
        { name: 'Insulin Glargine', dosage: '20 units', frequency: 'Once daily at bedtime', duration: 'Ongoing' },
      ]),
      followUpPlan: JSON.stringify([
        { date: '2024-03-01', type: 'Lab work', notes: 'Comprehensive metabolic panel, eGFR' },
        { date: '2024-04-01', type: 'In-person', notes: 'Nephrology follow-up' },
        { date: '2024-06-01', type: 'Lab work', notes: 'Repeat kidney function tests' },
      ]),
      durationWeeks: 24,
    },
    {
      doctorIndex: 2,
      title: 'Hypothyroidism Management',
      description: 'Thyroid hormone replacement therapy and monitoring protocol.',
      goals: JSON.stringify([
        { description: 'Achieve normal TSH levels (0.4-4.0 mIU/L)', targetDate: '2024-05-01' },
        { description: 'Resolve symptoms of hypothyroidism', targetDate: '2024-04-01' },
      ]),
      interventions: JSON.stringify([
        { type: 'medication', description: 'Thyroid hormone replacement therapy', frequency: 'Daily' },
        { type: 'monitoring', description: 'Symptom tracking and energy level monitoring', frequency: 'Weekly' },
      ]),
      medications: JSON.stringify([
        { name: 'Levothyroxine', dosage: '50mcg', frequency: 'Once daily on empty stomach', duration: 'Ongoing' },
      ]),
      followUpPlan: JSON.stringify([
        { date: '2024-04-01', type: 'Lab work', notes: 'TSH, Free T4 levels' },
        { date: '2024-05-01', type: 'Telehealth', notes: 'Review labs and adjust dose if needed' },
      ]),
      durationWeeks: 8,
    },
  ];

  const createdProtocols = [];
  
  for (const protocolData of protocolsData) {
    const doctorId = doctorIds[protocolData.doctorIndex];
    if (!doctorId) continue;
    
    const protocol = await prisma.protocol.create({
      data: {
        doctorId,
        title: protocolData.title,
        description: protocolData.description,
        status: ProtocolStatus.ACTIVE,
        goals: protocolData.goals,
        interventions: protocolData.interventions,
        medications: protocolData.medications,
        followUpPlan: protocolData.followUpPlan,
        durationWeeks: protocolData.durationWeeks,
        startDate: new Date(),
        endDate: new Date(Date.now() + (protocolData.durationWeeks || 12) * 7 * 24 * 60 * 60 * 1000),
        publishedAt: new Date(),
      },
    });
    
    createdProtocols.push(protocol);
    console.log(`   ✓ Created protocol: ${protocolData.title}`);
  }
  
  // Assign protocols to patients
  console.log('   📎 Assigning protocols to patients...');
  
  const assignments = [
    { protocolIndex: 0, patientIndex: 2 }, // Cardiac Rehab -> Michael Johnson
    { protocolIndex: 0, patientIndex: 4 }, // Cardiac Rehab -> Robert Brown
    { protocolIndex: 1, patientIndex: 0 }, // Diabetes Management -> John Doe
    { protocolIndex: 2, patientIndex: 4 }, // CKD Management -> Robert Brown
    { protocolIndex: 3, patientIndex: 1 }, // Hypothyroidism -> Jane Smith
  ];
  
  for (const assignment of assignments) {
    const protocol = createdProtocols[assignment.protocolIndex];
    const patientId = patientIds[assignment.patientIndex];
    
    if (!protocol || !patientId) continue;
    
    await prisma.protocolAssignment.create({
      data: {
        protocolId: protocol.id,
        patientId,
        status: ProtocolStatus.ACTIVE,
        startedAt: new Date(),
        progress: randomInt(10, 50),
        adherenceScore: randomFloat(70, 95, 2),
      },
    });
    
    console.log(`      ✓ Assigned protocol[${assignment.protocolIndex}] to patient[${assignment.patientIndex}]`);
  }
}

async function createInviteTokens(doctors: any[]) {
  console.log('🎫 Creating invite tokens...');
  
  const doctorIds = doctors
    .filter(d => d.doctor)
    .map(d => d.id);

  const invites = [
    {
      invitedBy: doctorIds[0],
      inviteeEmail: 'new.patient1@example.com',
      status: InviteStatus.PENDING,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
    {
      invitedBy: doctorIds[1],
      inviteeEmail: 'new.patient2@example.com',
      status: InviteStatus.PENDING,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      invitedBy: doctorIds[2],
      inviteeEmail: 'expired.patient@example.com',
      status: InviteStatus.EXPIRED,
      expiresAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Expired yesterday
    },
  ];

  for (const invite of invites) {
    if (!invite.invitedBy) continue;
    
    const token = require('crypto').randomBytes(32).toString('hex');
    
    await prisma.inviteToken.create({
      data: {
        token,
        invitedBy: invite.invitedBy,
        inviteeEmail: invite.inviteeEmail,
        status: invite.status,
        expiresAt: invite.expiresAt,
      },
    });
    
    console.log(`   ✓ Created invite token for: ${invite.inviteeEmail}`);
  }
}

async function createSessions(users: any[]) {
  console.log('🔐 Creating test sessions...');
  
  const userIds = users.map(u => u.id).filter(Boolean);
  
  for (const userId of userIds.slice(0, 3)) {
    const sessionToken = require('crypto').randomBytes(32).toString('hex');
    
    await prisma.session.create({
      data: {
        userId,
        sessionToken,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        status: SessionStatus.ACTIVE,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        ipAddress: '192.168.1.100',
      },
    });
    
    console.log(`   ✓ Created session for user: ${userId}`);
  }
}

async function createAuditLogs(users: any[]) {
  console.log('📝 Creating audit logs...');
  
  const userIds = users.map(u => u.id).filter(Boolean);
  
  const actions = ['LOGIN', 'VIEW_PATIENT', 'VIEW_MEASUREMENT', 'UPDATE_PROTOCOL', 'CREATE_MEASUREMENT'];
  const entityTypes = ['User', 'Patient', 'Measurement', 'Protocol', 'Session'];
  
  for (let i = 0; i < 20; i++) {
    const userId = randomElement(userIds);
    const action = randomElement(actions);
    const entityType = randomElement(entityTypes);
    
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId: `test-entity-${i}`,
        ipAddress: `192.168.1.${randomInt(1, 255)}`,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        requestMethod: action.includes('VIEW') ? 'GET' : 'POST',
        requestPath: `/api/${entityType.toLowerCase()}`,
        status: 'SUCCESS',
      },
    });
  }
  
  console.log(`   ✓ Created 20 audit log entries`);
}

// ============================================
// MAIN SEED FUNCTION
// ============================================

async function main() {
  console.log('\n🌱 Starting database seed...\n');
  console.log('========================================');
  console.log('  CurieV2 Database Seed Script');
  console.log('========================================\n');
  
  try {
    // Clean existing data (in reverse order of dependencies)
    console.log('🧹 Cleaning existing data...\n');
    await prisma.auditLog.deleteMany({});
    await prisma.session.deleteMany({});
    await prisma.inviteToken.deleteMany({});
    await prisma.protocolAssignment.deleteMany({});
    await prisma.measurement.deleteMany({});
    await prisma.protocol.deleteMany({});
    await prisma.doctorPatient.deleteMany({});
    await prisma.patient.deleteMany({});
    await prisma.doctor.deleteMany({});
    await prisma.account.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.verificationToken.deleteMany({});
    console.log('   ✓ Database cleaned\n');
    
    // Create seed data
    const admins = await createAdminUsers();
    const doctors = await createDoctors();
    const patients = await createPatients();
    
    await createDoctorPatientRelationships(doctors, patients);
    await createMeasurements(patients);
    await createProtocols(doctors, patients);
    await createInviteTokens(doctors);
    
    const allUsers = [...admins, ...doctors, ...patients];
    await createSessions(allUsers);
    await createAuditLogs(allUsers);
    
    console.log('\n========================================');
    console.log('  ✅ Seed completed successfully!');
    console.log('========================================\n');
    
    console.log('📋 Test Credentials:');
    console.log('   Password for all users: TestPassword123!\n');
    console.log('   Admins:');
    admins.forEach(a => console.log(`     - ${a.email}`));
    console.log('\n   Doctors:');
    doctors.forEach(d => console.log(`     - ${d.email}`));
    console.log('\n   Patients:');
    patients.forEach(p => console.log(`     - ${p.email}`));
    console.log('\n');
    
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

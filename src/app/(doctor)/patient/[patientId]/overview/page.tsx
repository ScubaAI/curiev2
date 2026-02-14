'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';

interface PatientInfo {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  bloodType: string;
  allergies: string[];
  createdAt: string;
}

interface HealthMetrics {
  weight: { value: number; unit: string; date: string };
  height: { value: number; unit: string };
  bmi: { value: number; status: string };
  bloodPressure: { systolic: number; diastolic: number; date: string };
  heartRate: { value: number; date: string };
}

interface RecentActivity {
  id: string;
  type: 'measurement' | 'protocol' | 'note';
  description: string;
  timestamp: string;
}

export default function PatientOverviewPage() {
  const params = useParams();
  const patientId = params.patientId as string;

  const [patient, setPatient] = useState<PatientInfo | null>(null);
  const [metrics, setMetrics] = useState<HealthMetrics | null>(null);
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        // TODO: Replace with actual API call
        // Simulated data
        setPatient({
          id: patientId,
          name: 'María García',
          email: 'maria.garcia@email.com',
          phone: '+1 (555) 123-4567',
          dateOfBirth: '1985-03-15',
          gender: 'Female',
          bloodType: 'A+',
          allergies: ['Penicillin', 'Peanuts'],
          createdAt: '2024-01-15',
        });

        setMetrics({
          weight: { value: 68.5, unit: 'kg', date: '2024-02-10' },
          height: { value: 165, unit: 'cm' },
          bmi: { value: 25.1, status: 'Normal' },
          bloodPressure: { systolic: 120, diastolic: 80, date: '2024-02-12' },
          heartRate: { value: 72, date: '2024-02-12' },
        });

        setActivities([
          {
            id: '1',
            type: 'measurement',
            description: 'Blood pressure recorded: 120/80 mmHg',
            timestamp: '2 hours ago',
          },
          {
            id: '2',
            type: 'protocol',
            description: 'Completed "Hypertension Management" protocol milestone',
            timestamp: '1 day ago',
          },
          {
            id: '3',
            type: 'note',
            description: 'Doctor added a consultation note',
            timestamp: '2 days ago',
          },
          {
            id: '4',
            type: 'measurement',
            description: 'Weight recorded: 68.5 kg',
            timestamp: '4 days ago',
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPatientData();
  }, [patientId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin"></div>
          <p className="text-gray-500">Loading patient data...</p>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Patient not found</p>
        <Link href="/doctor" className="btn btn-primary mt-4">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/doctor" className="hover:text-gray-700">
          Dashboard
        </Link>
        <span>/</span>
        <span className="text-gray-900">{patient.name}</span>
      </nav>

      {/* Patient Header */}
      <div className="card p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
              <span className="text-2xl font-bold text-emerald-700">
                {patient.name.charAt(0)}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{patient.name}</h1>
              <p className="text-gray-500">{patient.email}</p>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-sm text-gray-500">
                  DOB: {new Date(patient.dateOfBirth).toLocaleDateString()}
                </span>
                <span className="text-sm text-gray-500">{patient.gender}</span>
                <span className="text-sm text-gray-500">Blood: {patient.bloodType}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/doctor/patient/${patientId}/measurements`}
              className="btn btn-secondary"
            >
              View Measurements
            </Link>
            <Link
              href={`/doctor/patient/${patientId}/protocol`}
              className="btn btn-primary"
            >
              Manage Protocol
            </Link>
          </div>
        </div>

        {/* Allergies Alert */}
        {patient.allergies.length > 0 && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200">
            <div className="flex items-center gap-2">
              <svg
                className="w-5 h-5 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-1.964-1.333-2.732 0L3.082 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span className="text-sm font-medium text-red-800">
                Allergies: {patient.allergies.join(', ')}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-8">
          <Link
            href={`/doctor/patient/${patientId}/overview`}
            className="py-4 px-1 border-b-2 border-emerald-500 text-emerald-600 font-medium"
          >
            Overview
          </Link>
          <Link
            href={`/doctor/patient/${patientId}/measurements`}
            className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          >
            Measurements
          </Link>
          <Link
            href={`/doctor/patient/${patientId}/protocol`}
            className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          >
            Protocol
          </Link>
        </nav>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Key Metrics */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Key Metrics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Weight */}
              <div className="p-4 rounded-lg bg-gray-50">
                <p className="text-sm text-gray-500">Weight</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {metrics?.weight.value} <span className="text-sm font-normal">{metrics?.weight.unit}</span>
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {metrics?.weight.date}
                </p>
              </div>

              {/* Height */}
              <div className="p-4 rounded-lg bg-gray-50">
                <p className="text-sm text-gray-500">Height</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {metrics?.height.value} <span className="text-sm font-normal">{metrics?.height.unit}</span>
                </p>
              </div>

              {/* BMI */}
              <div className="p-4 rounded-lg bg-gray-50">
                <p className="text-sm text-gray-500">BMI</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {metrics?.bmi.value}
                </p>
                <p className="text-xs text-emerald-600 mt-1">
                  {metrics?.bmi.status}
                </p>
              </div>

              {/* Blood Pressure */}
              <div className="p-4 rounded-lg bg-gray-50">
                <p className="text-sm text-gray-500">Blood Pressure</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {metrics?.bloodPressure.systolic}/{metrics?.bloodPressure.diastolic}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  mmHg - {metrics?.bloodPressure.date}
                </p>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      activity.type === 'measurement'
                        ? 'bg-blue-100 text-blue-600'
                        : activity.type === 'protocol'
                        ? 'bg-emerald-100 text-emerald-600'
                        : 'bg-amber-100 text-amber-600'
                    }`}
                  >
                    {activity.type === 'measurement' ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                    ) : activity.type === 'protocol' ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                        />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contact Info */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <span className="text-sm text-gray-600">{patient.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                <span className="text-sm text-gray-600">{patient.phone}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <button className="w-full btn btn-secondary justify-start">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
                Send Message
              </button>
              <button className="w-full btn btn-secondary justify-start">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Add Note
              </button>
              <button className="w-full btn btn-secondary justify-start">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Schedule Appointment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
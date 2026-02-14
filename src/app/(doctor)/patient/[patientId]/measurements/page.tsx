'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';

interface Measurement {
  id: string;
  type: string;
  value: number;
  unit: string;
  date: string;
  notes?: string;
}

interface PatientInfo {
  id: string;
  name: string;
}

export default function PatientMeasurementsPage() {
  const params = useParams();
  const patientId = params.patientId as string;

  const [patient, setPatient] = useState<PatientInfo | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');

  useEffect(() => {
    const fetchMeasurements = async () => {
      try {
        // TODO: Replace with actual API call
        setPatient({
          id: patientId,
          name: 'María García',
        });

        setMeasurements([
          {
            id: '1',
            type: 'blood_pressure',
            value: 120,
            unit: 'mmHg (systolic)',
            date: '2024-02-12T10:30:00',
            notes: 'Normal reading',
          },
          {
            id: '2',
            type: 'blood_pressure',
            value: 80,
            unit: 'mmHg (diastolic)',
            date: '2024-02-12T10:30:00',
          },
          {
            id: '3',
            type: 'heart_rate',
            value: 72,
            unit: 'bpm',
            date: '2024-02-12T10:30:00',
          },
          {
            id: '4',
            type: 'weight',
            value: 68.5,
            unit: 'kg',
            date: '2024-02-10T08:00:00',
          },
          {
            id: '5',
            type: 'blood_glucose',
            value: 95,
            unit: 'mg/dL',
            date: '2024-02-09T07:00:00',
            notes: 'Fasting glucose',
          },
          {
            id: '6',
            type: 'weight',
            value: 68.8,
            unit: 'kg',
            date: '2024-02-03T08:00:00',
          },
          {
            id: '7',
            type: 'blood_pressure',
            value: 118,
            unit: 'mmHg (systolic)',
            date: '2024-02-01T11:00:00',
          },
          {
            id: '8',
            type: 'heart_rate',
            value: 68,
            unit: 'bpm',
            date: '2024-02-01T11:00:00',
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMeasurements();
  }, [patientId]);

  const measurementTypes = [
    { value: 'all', label: 'All Measurements' },
    { value: 'blood_pressure', label: 'Blood Pressure' },
    { value: 'heart_rate', label: 'Heart Rate' },
    { value: 'weight', label: 'Weight' },
    { value: 'blood_glucose', label: 'Blood Glucose' },
  ];

  const filteredMeasurements = selectedType === 'all'
    ? measurements
    : measurements.filter((m) => m.type === selectedType);

  const getTypeLabel = (type: string) => {
    const found = measurementTypes.find((t) => t.value === type);
    return found?.label || type;
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      blood_pressure: 'bg-red-100 text-red-700',
      heart_rate: 'bg-pink-100 text-pink-700',
      weight: 'bg-blue-100 text-blue-700',
      blood_glucose: 'bg-amber-100 text-amber-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin"></div>
          <p className="text-gray-500">Loading measurements...</p>
        </div>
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
        <Link href={`/doctor/patient/${patientId}/overview`} className="hover:text-gray-700">
          {patient?.name || 'Patient'}
        </Link>
        <span>/</span>
        <span className="text-gray-900">Measurements</span>
      </nav>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patient Measurements</h1>
          <p className="text-gray-500 mt-1">Health metrics history for {patient?.name}</p>
        </div>
        <button className="btn btn-primary">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Measurement
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-8">
          <Link
            href={`/doctor/patient/${patientId}/overview`}
            className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          >
            Overview
          </Link>
          <Link
            href={`/doctor/patient/${patientId}/measurements`}
            className="py-4 px-1 border-b-2 border-emerald-500 text-emerald-600 font-medium"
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

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <div className="card p-4">
            <h3 className="font-medium text-gray-900 mb-3">Filter by Type</h3>
            <div className="space-y-2">
              {measurementTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setSelectedType(type.value)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedType === type.value
                      ? 'bg-emerald-100 text-emerald-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Charts Placeholder */}
          <div className="card p-4 mt-6">
            <h3 className="font-medium text-gray-900 mb-3">Trend Charts</h3>
            <div className="aspect-square bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center p-4">
                <svg
                  className="w-12 h-12 mx-auto text-gray-300 mb-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                  />
                </svg>
                <p className="text-sm text-gray-500">Charts coming soon</p>
              </div>
            </div>
          </div>
        </div>

        {/* Measurements Table */}
        <div className="lg:col-span-3">
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Value
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Notes
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredMeasurements.map((measurement) => (
                    <tr key={measurement.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(
                            measurement.type
                          )}`}
                        >
                          {getTypeLabel(measurement.type)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-lg font-semibold text-gray-900">
                          {measurement.value}
                        </span>
                        <span className="text-sm text-gray-500 ml-1">
                          {measurement.unit}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(measurement.date).toLocaleDateString()} at{' '}
                        {new Date(measurement.date).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {measurement.notes || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <button className="text-emerald-600 hover:text-emerald-700 font-medium">
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredMeasurements.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">No measurements found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
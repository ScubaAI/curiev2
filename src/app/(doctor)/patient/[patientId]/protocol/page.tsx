'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';

interface Protocol {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'paused';
  startDate: string;
  endDate?: string;
  progress: number;
  milestones: Milestone[];
}

interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string;
}

interface PatientInfo {
  id: string;
  name: string;
}

export default function PatientProtocolPage() {
  const params = useParams();
  const patientId = params.patientId as string;

  const [patient, setPatient] = useState<PatientInfo | null>(null);
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProtocols = async () => {
      try {
        // TODO: Replace with actual API call
        setPatient({
          id: patientId,
          name: 'María García',
        });

        setProtocols([
          {
            id: '1',
            name: 'Hypertension Management',
            description: 'Blood pressure monitoring and lifestyle modifications',
            status: 'active',
            startDate: '2024-01-15',
            progress: 65,
            milestones: [
              { id: '1', title: 'Initial assessment', completed: true, dueDate: '2024-01-15' },
              { id: '2', title: 'Baseline measurements', completed: true, dueDate: '2024-01-22' },
              { id: '3', title: 'Diet plan implementation', completed: true, dueDate: '2024-02-01' },
              { id: '4', title: 'Exercise routine setup', completed: false, dueDate: '2024-02-15' },
              { id: '5', title: 'Monthly review', completed: false, dueDate: '2024-02-28' },
            ],
          },
          {
            id: '2',
            name: 'Weight Management Program',
            description: 'Structured weight loss program with nutrition guidance',
            status: 'active',
            startDate: '2024-02-01',
            progress: 30,
            milestones: [
              { id: '1', title: 'Initial weigh-in', completed: true, dueDate: '2024-02-01' },
              { id: '2', title: 'Nutrition consultation', completed: true, dueDate: '2024-02-05' },
              { id: '3', title: 'Meal planning session', completed: false, dueDate: '2024-02-12' },
              { id: '4', title: 'Progress check', completed: false, dueDate: '2024-02-20' },
            ],
          },
          {
            id: '3',
            name: 'Diabetes Prevention',
            description: 'Pre-diabetes intervention program',
            status: 'completed',
            startDate: '2023-10-01',
            endDate: '2024-01-15',
            progress: 100,
            milestones: [
              { id: '1', title: 'Initial screening', completed: true, dueDate: '2023-10-01' },
              { id: '2', title: 'Lifestyle coaching', completed: true, dueDate: '2023-11-15' },
              { id: '3', title: 'Follow-up assessment', completed: true, dueDate: '2024-01-15' },
            ],
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProtocols();
  }, [patientId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-emerald-100 text-emerald-700';
      case 'completed':
        return 'bg-blue-100 text-blue-700';
      case 'paused':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin"></div>
          <p className="text-gray-500">Loading protocols...</p>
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
        <span className="text-gray-900">Protocol</span>
      </nav>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patient Protocols</h1>
          <p className="text-gray-500 mt-1">Treatment protocols for {patient?.name}</p>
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
          Assign Protocol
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
            className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          >
            Measurements
          </Link>
          <Link
            href={`/doctor/patient/${patientId}/protocol`}
            className="py-4 px-1 border-b-2 border-emerald-500 text-emerald-600 font-medium"
          >
            Protocol
          </Link>
        </nav>
      </div>

      {/* Protocol List */}
      <div className="space-y-6">
        {protocols.map((protocol) => (
          <div key={protocol.id} className="card overflow-hidden">
            {/* Protocol Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {protocol.name}
                    </h3>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                        protocol.status
                      )}`}
                    >
                      {protocol.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">{protocol.description}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    Started: {new Date(protocol.startDate).toLocaleDateString()}
                    {protocol.endDate && (
                      <> - Ended: {new Date(protocol.endDate).toLocaleDateString()}</>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {protocol.status === 'active' && (
                    <>
                      <button className="btn btn-secondary text-sm py-1.5">
                        Pause
                      </button>
                      <button className="btn btn-primary text-sm py-1.5">
                        Edit
                      </button>
                    </>
                  )}
                  {protocol.status === 'completed' && (
                    <button className="btn btn-secondary text-sm py-1.5">
                      View Report
                    </button>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              {protocol.status === 'active' && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-500">Progress</span>
                    <span className="text-sm font-medium text-gray-900">
                      {protocol.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${protocol.progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Milestones */}
            <div className="p-6 bg-gray-50">
              <h4 className="text-sm font-medium text-gray-700 mb-4">Milestones</h4>
              <div className="space-y-3">
                {protocol.milestones.map((milestone, index) => (
                  <div
                    key={milestone.id}
                    className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200"
                  >
                    {/* Status Icon */}
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        milestone.completed
                          ? 'bg-emerald-100 text-emerald-600'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      {milestone.completed ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      ) : (
                        <span className="text-xs font-medium">{index + 1}</span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <p
                        className={`text-sm font-medium ${
                          milestone.completed ? 'text-gray-900' : 'text-gray-600'
                        }`}
                      >
                        {milestone.title}
                      </p>
                      <p className="text-xs text-gray-400">
                        Due: {new Date(milestone.dueDate).toLocaleDateString()}
                      </p>
                    </div>

                    {/* Action */}
                    {!milestone.completed && protocol.status === 'active' && (
                      <button className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">
                        Mark Complete
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}

        {protocols.length === 0 && (
          <div className="card p-12 text-center">
            <svg
              className="w-12 h-12 mx-auto text-gray-300 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No protocols assigned</h3>
            <p className="text-gray-500 mb-4">
              Get started by assigning a treatment protocol to this patient.
            </p>
            <button className="btn btn-primary">
              Assign Protocol
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
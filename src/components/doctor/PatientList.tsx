import React, { useState, useMemo } from 'react';
import { PatientCard } from './PatientCard';
import { LoadingSkeleton } from '../shared/LoadingSkeleton';

// Types
interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  status: 'active' | 'inactive' | 'critical' | 'pending';
  lastMeasurement?: {
    type: string;
    value: number;
    unit: string;
    date: string;
  };
  avatarUrl?: string;
}

interface PatientListProps {
  patients: Patient[];
  loading?: boolean;
  onPatientSelect?: (patient: Patient) => void;
  selectedPatientId?: string;
  className?: string;
}

// Status filter options
const statusOptions = [
  { value: 'all', label: 'All Patients' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'critical', label: 'Critical' },
  { value: 'pending', label: 'Pending' },
];

// Search icon
const SearchIcon = () => (
  <svg
    className="w-5 h-5 text-gray-400"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />
  </svg>
);

// Empty state component
const EmptyState: React.FC<{ hasSearch: boolean; hasFilter: boolean }> = ({
  hasSearch,
  hasFilter,
}) => (
  <div className="flex flex-col items-center justify-center py-12 px-4">
    <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
      <svg
        className="w-8 h-8 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
    </div>
    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
      {hasSearch || hasFilter ? 'No patients found' : 'No patients yet'}
    </h3>
    <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-sm">
      {hasSearch || hasFilter
        ? 'Try adjusting your search or filter criteria'
        : 'Patients will appear here once they are added to your care'}
    </p>
  </div>
);

export const PatientList: React.FC<PatientListProps> = ({
  patients,
  loading = false,
  onPatientSelect,
  selectedPatientId,
  className = '',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Filter and search patients
  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      // Status filter
      if (statusFilter !== 'all' && patient.status !== statusFilter) {
        return false;
      }

      // Search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const fullName = `${patient.firstName} ${patient.lastName}`.toLowerCase();
        return (
          fullName.includes(query) ||
          patient.email.toLowerCase().includes(query) ||
          (patient.phone && patient.phone.includes(query))
        );
      }

      return true;
    });
  }, [patients, searchQuery, statusFilter]);

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Search and Filter Header */}
      <div className="flex-shrink-0 p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search input */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <SearchIcon />
            </div>
            <input
              type="text"
              placeholder="Search patients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 dark:text-white"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Results count */}
        <div className="mt-3 flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {filteredPatients.length} patient{filteredPatients.length !== 1 ? 's' : ''}
          </p>
          {(searchQuery || statusFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="text-sm text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Patient list */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="space-y-3">
            <LoadingSkeleton variant="list" count={5} />
          </div>
        ) : filteredPatients.length === 0 ? (
          <EmptyState
            hasSearch={!!searchQuery}
            hasFilter={statusFilter !== 'all'}
          />
        ) : (
          <div className="space-y-2">
            {filteredPatients.map((patient) => (
              <PatientCard
                key={patient.id}
                patient={patient}
                onClick={() => onPatientSelect?.(patient)}
                isActive={selectedPatientId === patient.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientList;

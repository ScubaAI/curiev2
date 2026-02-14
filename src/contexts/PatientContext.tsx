'use client';

import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';

// Status filter type
export type StatusFilter = 'all' | 'active' | 'inactive' | 'critical' | 'pending';

// PatientSummary interface for list views
export interface PatientSummary {
  id: string;
  name: string;
  email: string;
  phone?: string;
  dateOfBirth: string;
  gender: string;
  bloodType?: string;
  status: 'active' | 'inactive' | 'critical' | 'pending';
  lastVisit?: string;
  upcomingAppointment?: string;
  profileImage?: string;
}

// Context state interface
interface PatientContextState {
  selectedPatientId: string | null;
  searchQuery: string;
  statusFilter: StatusFilter;
  patients: PatientSummary[];
  isLoading: boolean;
  error: string | null;
}

// Context actions interface
interface PatientContextActions {
  setSelectedPatientId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setStatusFilter: (status: StatusFilter) => void;
  refreshPatients: () => Promise<void>;
  getSelectedPatient: () => PatientSummary | undefined;
}

// Combined context value type
type PatientContextValue = PatientContextState & PatientContextActions;

// Default state values
const defaultState: PatientContextState = {
  selectedPatientId: null,
  searchQuery: '',
  statusFilter: 'all',
  patients: [],
  isLoading: false,
  error: null,
};

// Create the context with undefined default
const PatientContext = createContext<PatientContextValue | undefined>(undefined);

// Props for the provider component
interface PatientProviderProps {
  children: ReactNode;
  initialPatients?: PatientSummary[];
}

/**
 * PatientProvider component that wraps the doctor's dashboard area.
 * Provides patient state management and actions through context.
 */
export function PatientProvider({ children, initialPatients = [] }: PatientProviderProps) {
  // State management
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [patients, setPatients] = useState<PatientSummary[]>(initialPatients);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Refresh patients from the API
  const refreshPatients = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/doctor', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch patients: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      // Transform API data to PatientSummary format if needed
      const patientSummaries: PatientSummary[] = (data.patients || data || []).map(
        (patient: Record<string, unknown>) => ({
          id: patient.id as string,
          name: patient.name as string,
          email: patient.email as string,
          phone: patient.phone as string | undefined,
          dateOfBirth: patient.dateOfBirth as string,
          gender: patient.gender as string,
          bloodType: patient.bloodType as string | undefined,
          status: (patient.status as PatientSummary['status']) || 'active',
          lastVisit: patient.lastVisit as string | undefined,
          upcomingAppointment: patient.upcomingAppointment as string | undefined,
          profileImage: patient.profileImage as string | undefined,
        })
      );

      setPatients(patientSummaries);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      console.error('Error refreshing patients:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get the currently selected patient
  const getSelectedPatient = useCallback((): PatientSummary | undefined => {
    if (!selectedPatientId) return undefined;
    return patients.find((patient) => patient.id === selectedPatientId);
  }, [selectedPatientId, patients]);

  // Memoized context value to prevent unnecessary re-renders
  const contextValue = useMemo<PatientContextValue>(
    () => ({
      // State
      selectedPatientId,
      searchQuery,
      statusFilter,
      patients,
      isLoading,
      error,
      // Actions
      setSelectedPatientId,
      setSearchQuery,
      setStatusFilter,
      refreshPatients,
      getSelectedPatient,
    }),
    [
      selectedPatientId,
      searchQuery,
      statusFilter,
      patients,
      isLoading,
      error,
      refreshPatients,
      getSelectedPatient,
    ]
  );

  return (
    <PatientContext.Provider value={contextValue}>
      {children}
    </PatientContext.Provider>
  );
}

/**
 * Custom hook for consuming the PatientContext.
 * Throws an error if used outside of PatientProvider.
 * 
 * @returns PatientContextValue with state and actions
 * @throws Error if used outside of PatientProvider
 */
export function usePatientContext(): PatientContextValue {
  const context = useContext(PatientContext);

  if (context === undefined) {
    throw new Error(
      'usePatientContext must be used within a PatientProvider. ' +
      'Make sure to wrap your component tree with <PatientProvider>.'
    );
  }

  return context;
}

// Export the context for advanced use cases
export { PatientContext };
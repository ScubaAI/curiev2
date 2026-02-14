'use client';

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { usePatientContext, PatientSummary, StatusFilter } from '../contexts/PatientContext';

/**
 * Types for Patient Hook
 */

export interface Patient extends PatientSummary {
  address?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  medicalHistory?: string[];
  allergies?: string[];
  currentMedications?: string[];
  primaryDoctor?: string;
  insuranceProvider?: string;
  insuranceNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Measurement {
  id: string;
  patientId: string;
  type: 'blood_pressure' | 'heart_rate' | 'weight' | 'glucose' | 'oxygen_saturation' | 'temperature' | 'steps' | 'sleep';
  value: number | string;
  unit: string;
  systolic?: number;
  diastolic?: number;
  notes?: string;
  recordedAt: string;
  source: 'manual' | 'withings' | 'apple_health' | 'fitbit' | 'other';
}

export interface Protocol {
  id: string;
  patientId: string;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  startDate: string;
  endDate?: string;
  goals: ProtocolGoal[];
  medications?: ProtocolMedication[];
  activities?: ProtocolActivity[];
  createdAt: string;
  updatedAt: string;
}

export interface ProtocolGoal {
  id: string;
  type: 'measurement' | 'activity' | 'medication';
  target: string;
  currentValue?: string | number;
  unit: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  progress: number; // 0-100 percentage
}

export interface ProtocolMedication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  times: string[];
  instructions?: string;
}

export interface ProtocolActivity {
  id: string;
  type: string;
  duration: number; // in minutes
  frequency: string;
  instructions?: string;
}

export interface UsePatientOptions {
  autoFetch?: boolean;
  cacheTimeout?: number;
}

export interface UsePatientReturn {
  selectedPatient: Patient | null;
  patients: PatientSummary[];
  isLoading: boolean;
  error: string | null;
  selectPatient: (patientId: string) => void;
  fetchPatients: () => Promise<void>;
  fetchPatientById: (id: string) => Promise<Patient>;
  updatePatient: (id: string, data: Partial<Patient>) => Promise<void>;
  getPatientMeasurements: (patientId: string) => Promise<Measurement[]>;
  getPatientProtocols: (patientId: string) => Promise<Protocol[]>;
  searchPatients: (query: string) => PatientSummary[];
  filterPatientsByStatus: (status: StatusFilter) => PatientSummary[];
  clearSelection: () => void;
  clearError: () => void;
}

/**
 * Cache for patient data
 */
const patientCache = new Map<string, { data: Patient; timestamp: number }>();
const measurementsCache = new Map<string, { data: Measurement[]; timestamp: number }>();
const protocolsCache = new Map<string, { data: Protocol[]; timestamp: number }>();

/**
 * Custom hook for patient operations
 * 
 * Uses PatientContext internally for shared state management.
 * Provides comprehensive patient data operations including CRUD,
 * measurements, protocols, and search/filter functionality.
 * 
 * @param options - Configuration options for the hook
 * @returns UsePatientReturn with state and actions
 */
export function usePatient(options: UsePatientOptions = {}): UsePatientReturn {
  const {
    autoFetch = true,
    cacheTimeout = 5 * 60 * 1000, // 5 minutes
  } = options;

  // Get context values
  const context = usePatientContext();
  
  // Local state for detailed patient data
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Refs for managing async operations
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Check if cache is valid
   */
  const isCacheValid = useCallback((timestamp: number): boolean => {
    return Date.now() - timestamp < cacheTimeout;
  }, [cacheTimeout]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    if (autoFetch && context.patients.length === 0) {
      fetchPatients();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  /**
   * Handle errors consistently
   */
  const handleError = useCallback((err: unknown, defaultMessage: string): void => {
    const errorMessage = err instanceof Error ? err.message : defaultMessage;
    setError(errorMessage);
    console.error('Patient operation error:', err);
  }, []);

  /**
   * Fetches all patients (list view)
   */
  const fetchPatients = useCallback(async (): Promise<void> => {
    await context.refreshPatients();
  }, [context]);

  /**
   * Selects a patient by ID and fetches full details
   */
  const selectPatient = useCallback((patientId: string): void => {
    context.setSelectedPatientId(patientId);
    
    // Fetch full patient details
    fetchPatientById(patientId)
      .then((patient) => {
        setSelectedPatient(patient);
      })
      .catch((err) => {
        handleError(err, 'Failed to load patient details');
      });
  }, [context, handleError]);

  /**
   * Fetches a single patient by ID with full details
   */
  const fetchPatientById = useCallback(async (id: string): Promise<Patient> => {
    // Check cache first
    const cached = patientCache.get(id);
    if (cached && isCacheValid(cached.timestamp)) {
      return cached.data;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/patient/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch patient: ${response.status}`);
      }

      const data = await response.json();
      const patient: Patient = {
        id: data.id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        bloodType: data.bloodType,
        status: data.status || 'active',
        lastVisit: data.lastVisit,
        upcomingAppointment: data.upcomingAppointment,
        profileImage: data.profileImage,
        address: data.address,
        emergencyContact: data.emergencyContact,
        medicalHistory: data.medicalHistory,
        allergies: data.allergies,
        currentMedications: data.currentMedications,
        primaryDoctor: data.primaryDoctor,
        insuranceProvider: data.insuranceProvider,
        insuranceNumber: data.insuranceNumber,
        notes: data.notes,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };

      // Update cache
      patientCache.set(id, { data: patient, timestamp: Date.now() });
      
      return patient;
    } catch (err) {
      handleError(err, 'Failed to fetch patient details');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [isCacheValid, handleError]);

  /**
   * Updates patient data
   */
  const updatePatient = useCallback(async (id: string, data: Partial<Patient>): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/patient/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to update patient: ${response.status}`);
      }

      const updatedData = await response.json();
      
      // Update local state
      const updatedPatient: Patient = {
        ...selectedPatient!,
        ...data,
        updatedAt: new Date().toISOString(),
      };
      
      setSelectedPatient(updatedPatient);
      
      // Update cache
      patientCache.set(id, { data: updatedPatient, timestamp: Date.now() });
      
      // Refresh patient list in context
      await context.refreshPatients();
    } catch (err) {
      handleError(err, 'Failed to update patient');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [selectedPatient, context, handleError]);

  /**
   * Gets measurements for a patient
   */
  const getPatientMeasurements = useCallback(async (patientId: string): Promise<Measurement[]> => {
    // Check cache first
    const cached = measurementsCache.get(patientId);
    if (cached && isCacheValid(cached.timestamp)) {
      return cached.data;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/patient/${patientId}/measurements`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch measurements: ${response.status}`);
      }

      const data = await response.json();
      const measurements: Measurement[] = (data.measurements || data || []).map(
        (m: Record<string, unknown>) => ({
          id: m.id as string,
          patientId: m.patientId as string,
          type: m.type as Measurement['type'],
          value: m.value as number | string,
          unit: m.unit as string,
          systolic: m.systolic as number | undefined,
          diastolic: m.diastolic as number | undefined,
          notes: m.notes as string | undefined,
          recordedAt: m.recordedAt as string,
          source: m.source as Measurement['source'],
        })
      );

      // Update cache
      measurementsCache.set(patientId, { data: measurements, timestamp: Date.now() });
      
      return measurements;
    } catch (err) {
      handleError(err, 'Failed to fetch measurements');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [isCacheValid, handleError]);

  /**
   * Gets protocols for a patient
   */
  const getPatientProtocols = useCallback(async (patientId: string): Promise<Protocol[]> => {
    // Check cache first
    const cached = protocolsCache.get(patientId);
    if (cached && isCacheValid(cached.timestamp)) {
      return cached.data;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/patient/${patientId}/protocols`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch protocols: ${response.status}`);
      }

      const data = await response.json();
      const protocols: Protocol[] = (data.protocols || data || []).map(
        (p: Record<string, unknown>) => ({
          id: p.id as string,
          patientId: p.patientId as string,
          name: p.name as string,
          description: p.description as string,
          status: p.status as Protocol['status'],
          startDate: p.startDate as string,
          endDate: p.endDate as string | undefined,
          goals: (p.goals as ProtocolGoal[]) || [],
          medications: (p.medications as ProtocolMedication[]) || [],
          activities: (p.activities as ProtocolActivity[]) || [],
          createdAt: p.createdAt as string,
          updatedAt: p.updatedAt as string,
        })
      );

      // Update cache
      protocolsCache.set(patientId, { data: protocols, timestamp: Date.now() });
      
      return protocols;
    } catch (err) {
      handleError(err, 'Failed to fetch protocols');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [isCacheValid, handleError]);

  /**
   * Searches patients by query string
   */
  const searchPatients = useCallback((query: string): PatientSummary[] => {
    if (!query.trim()) {
      return context.patients;
    }

    const normalizedQuery = query.toLowerCase().trim();
    
    return context.patients.filter((patient) => {
      return (
        patient.name.toLowerCase().includes(normalizedQuery) ||
        patient.email.toLowerCase().includes(normalizedQuery) ||
        (patient.phone && patient.phone.includes(normalizedQuery)) ||
        (patient.bloodType && patient.bloodType.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [context.patients]);

  /**
   * Filters patients by status
   */
  const filterPatientsByStatus = useCallback((status: StatusFilter): PatientSummary[] => {
    if (status === 'all') {
      return context.patients;
    }
    
    return context.patients.filter((patient) => patient.status === status);
  }, [context.patients]);

  /**
   * Clears the selected patient
   */
  const clearSelection = useCallback((): void => {
    context.setSelectedPatientId(null);
    setSelectedPatient(null);
  }, [context]);

  /**
   * Clears the current error
   */
  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  /**
   * Memoized combined loading state
   */
  const combinedIsLoading = useMemo(() => {
    return isLoading || context.isLoading;
  }, [isLoading, context.isLoading]);

  /**
   * Memoized combined error state
   */
  const combinedError = useMemo(() => {
    return error || context.error;
  }, [error, context.error]);

  return {
    selectedPatient,
    patients: context.patients,
    isLoading: combinedIsLoading,
    error: combinedError,
    selectPatient,
    fetchPatients,
    fetchPatientById,
    updatePatient,
    getPatientMeasurements,
    getPatientProtocols,
    searchPatients,
    filterPatientsByStatus,
    clearSelection,
    clearError,
  };
}

export default usePatient;

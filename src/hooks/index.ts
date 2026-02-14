/**
 * Custom Hooks Index
 * 
 * Central export point for all custom hooks in the application.
 */

// AI Assistant Hook
export {
  useArkangel,
  default as useArkangelDefault,
  type Message,
  type SuggestedPrompt,
  type UseArkangelOptions,
  type UseArkangelReturn,
} from './useArkangel';

// Authentication Hook
export {
  useAuth,
  default as useAuthDefault,
  type User,
  type RegisterData,
  type LoginCredentials,
  type AuthTokens,
  type UseAuthOptions,
  type UseAuthReturn,
} from './useAuth';

// Patient Operations Hook
export {
  usePatient,
  default as usePatientDefault,
  type Patient,
  type Measurement,
  type Protocol,
  type ProtocolGoal,
  type ProtocolMedication,
  type ProtocolActivity,
  type UsePatientOptions,
  type UsePatientReturn,
} from './usePatient';

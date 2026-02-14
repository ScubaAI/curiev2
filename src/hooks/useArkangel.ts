'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Types for Arkangel AI Assistant Hook
 */

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isTyping?: boolean;
}

export interface SuggestedPrompt {
  id: string;
  title: string;
  prompt: string;
  category: 'diagnosis' | 'treatment' | 'medication' | 'general';
}

export interface UseArkangelOptions {
  apiEndpoint?: string;
  typingDelay?: number;
  maxHistoryLength?: number;
}

export interface UseArkangelReturn {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  isTyping: boolean;
  suggestedPrompts: SuggestedPrompt[];
  sendMessage: (content: string) => Promise<void>;
  clearHistory: () => void;
  retryLastMessage: () => Promise<void>;
}

/**
 * Suggested prompts for medical context
 */
const DEFAULT_SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    id: '1',
    title: 'Analyze Symptoms',
    prompt: 'Help me analyze the symptoms for a patient presenting with chest pain and shortness of breath.',
    category: 'diagnosis',
  },
  {
    id: '2',
    title: 'Drug Interactions',
    prompt: 'What are the potential drug interactions between warfarin and commonly prescribed antibiotics?',
    category: 'medication',
  },
  {
    id: '3',
    title: 'Treatment Protocol',
    prompt: 'Suggest a treatment protocol for a patient with newly diagnosed Type 2 diabetes.',
    category: 'treatment',
  },
  {
    id: '4',
    title: 'Lab Interpretation',
    prompt: 'Help me interpret these lab results: elevated troponin, normal ECG, and mild chest discomfort.',
    category: 'diagnosis',
  },
  {
    id: '5',
    title: 'Patient Education',
    prompt: 'Provide patient education materials for hypertension management and lifestyle modifications.',
    category: 'general',
  },
  {
    id: '6',
    title: 'Medication Dosage',
    prompt: 'What is the appropriate starting dosage for metformin in elderly patients with renal impairment?',
    category: 'medication',
  },
];

/**
 * Generate a unique ID for messages
 */
const generateMessageId = (): string => {
  return `msg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

/**
 * Custom hook for AI assistant (Arkangel) functionality
 * 
 * Provides state management and actions for interacting with the AI assistant,
 * including message handling, typing simulation, and suggested prompts.
 * 
 * @param options - Configuration options for the hook
 * @returns UseArkangelReturn with state and actions
 */
export function useArkangel(options: UseArkangelOptions = {}): UseArkangelReturn {
  const {
    apiEndpoint = '/api/arkangel',
    typingDelay = 1500,
    maxHistoryLength = 100,
  } = options;

  // State management
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState<boolean>(false);

  // Refs for managing async operations
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastUserMessageRef = useRef<string | null>(null);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  /**
   * Trims message history to prevent memory issues
   */
  const trimHistory = useCallback((history: Message[]): Message[] => {
    if (history.length <= maxHistoryLength) {
      return history;
    }
    // Keep system messages and trim oldest user/assistant messages
    const systemMessages = history.filter((m) => m.role === 'system');
    const otherMessages = history.filter((m) => m.role !== 'system');
    const trimmedOther = otherMessages.slice(-(maxHistoryLength - systemMessages.length));
    return [...systemMessages, ...trimmedOther];
  }, [maxHistoryLength]);

  /**
   * Simulates typing indicator for better UX
   */
  const simulateTyping = useCallback(async (): Promise<void> => {
    setIsTyping(true);
    await new Promise((resolve) => setTimeout(resolve, typingDelay));
    setIsTyping(false);
  }, [typingDelay]);

  /**
   * Sends a message to the AI assistant
   * 
   * @param content - The message content to send
   */
  const sendMessage = useCallback(async (content: string): Promise<void> => {
    if (!content.trim()) {
      return;
    }

    // Store for potential retry
    lastUserMessageRef.current = content;
    setError(null);

    // Create user message
    const userMessage: Message = {
      id: generateMessageId(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    // Add user message to history
    setMessages((prev) => trimHistory([...prev, userMessage]));
    setIsLoading(true);

    // Cancel any pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      // Simulate typing indicator
      await simulateTyping();

      // Make API request
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: content,
          history: messages.slice(-10), // Send last 10 messages for context
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API error: ${response.status}`);
      }

      const data = await response.json();

      // Create assistant message
      const assistantMessage: Message = {
        id: generateMessageId(),
        role: 'assistant',
        content: data.response || data.message || 'I apologize, but I was unable to process your request.',
        timestamp: new Date(),
      };

      setMessages((prev) => trimHistory([...prev, assistantMessage]));
    } catch (err) {
      // Ignore abort errors
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }

      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      console.error('Arkangel API error:', err);

      // Add error message to chat
      const errorMessageObj: Message = {
        id: generateMessageId(),
        role: 'system',
        content: `Error: ${errorMessage}. Please try again.`,
        timestamp: new Date(),
      };
      setMessages((prev) => trimHistory([...prev, errorMessageObj]));
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [apiEndpoint, messages, simulateTyping, trimHistory]);

  /**
   * Clears the chat history
   */
  const clearHistory = useCallback((): void => {
    setMessages([]);
    setError(null);
    lastUserMessageRef.current = null;
  }, []);

  /**
   * Retries the last user message
   */
  const retryLastMessage = useCallback(async (): Promise<void> => {
    if (lastUserMessageRef.current) {
      // Remove the last error message if present
      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1];
        if (lastMessage?.role === 'system' && lastMessage.content.startsWith('Error:')) {
          return prev.slice(0, -1);
        }
        return prev;
      });
      await sendMessage(lastUserMessageRef.current);
    }
  }, [sendMessage]);

  return {
    messages,
    isLoading,
    error,
    isTyping,
    suggestedPrompts: DEFAULT_SUGGESTED_PROMPTS,
    sendMessage,
    clearHistory,
    retryLastMessage,
  };
}

export default useArkangel;

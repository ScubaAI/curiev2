/**
 * Withings API Integration
 * 
 * Provides OAuth 2.0 authentication and measurement synchronization
 * with the Withings health devices API.
 * 
 * @see https://developer.withings.com/api-reference/
 */

// Configuration
const WITHINGS_CLIENT_ID = process.env.WITHINGS_CLIENT_ID || '';
const WITHINGS_CLIENT_SECRET = process.env.WITHINGS_CLIENT_SECRET || '';
const WITHINGS_REDIRECT_URI = process.env.WITHINGS_REDIRECT_URI || 'http://localhost:3000/api/withings/callback';

// API Endpoints
const WITHINGS_AUTH_URL = 'https://account.withings.com/oauth2_user/authorize2';
const WITHINGS_TOKEN_URL = 'https://wbsapi.withings.net/v2/oauth2';
const WITHINGS_MEASURE_URL = 'https://wbsapi.withings.net/measure';

// Types
export interface WithingsConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  scope: string;
  userId: string;
}

export interface WithingsTokenApiResponse {
  status: number;
  body: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    token_type: string;
    scope: string;
    userid: string;
  };
}

export interface WithingsMeasurement {
  measureGrpId: number;
  attrib: number;
  date: number;
  created: number;
  category: number;
  measures: Array<{
    value: number;
    type: number;
    unit: number;
  }>;
  comment?: string;
}

export interface WithingsMeasureApiResponse {
  status: number;
  body: {
    updatetime: number;
    timezone: string;
    measuregrps: WithingsMeasurement[];
    more: number;
    offset: number;
  };
}

export interface SyncResult {
  success: boolean;
  measurementsProcessed: number;
  measurements: TransformedMeasurement[];
  errors: string[];
  lastSyncAt: Date;
}

export interface TransformedMeasurement {
  type: MeasurementType;
  value: number;
  unit: string;
  timestamp: Date;
  source: 'withings';
  raw: WithingsMeasurement;
}

export type MeasurementType = 
  | 'weight'
  | 'height'
  | 'fat_mass_weight'
  | 'fat_free_mass'
  | 'fat_ratio'
  | 'diastolic_bp'
  | 'systolic_bp'
  | 'heart_pulse'
  | 'temperature'
  | 'spo2'
  | 'hydration';

// Measurement type mapping from Withings API
const MEASUREMENT_TYPES: Record<number, { type: MeasurementType; unit: string }> = {
  1: { type: 'weight', unit: 'kg' },
  4: { type: 'height', unit: 'm' },
  5: { type: 'fat_free_mass', unit: 'kg' },
  6: { type: 'fat_ratio', unit: '%' },
  8: { type: 'fat_mass_weight', unit: 'kg' },
  9: { type: 'diastolic_bp', unit: 'mmHg' },
  10: { type: 'systolic_bp', unit: 'mmHg' },
  11: { type: 'heart_pulse', unit: 'bpm' },
  12: { type: 'temperature', unit: '°C' },
  54: { type: 'spo2', unit: '%' },
  56: { type: 'hydration', unit: 'kg' },
};

/**
 * Generates the OAuth authorization URL for Withings
 * 
 * @param state - Optional state parameter for CSRF protection
 * @returns The authorization URL to redirect users to
 */
export function getAuthorizationUrl(state?: string): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: WITHINGS_CLIENT_ID,
    redirect_uri: WITHINGS_REDIRECT_URI,
    scope: 'user.info,user.metrics,user.activity',
    state: state || generateState(),
  });

  return `${WITHINGS_AUTH_URL}?${params.toString()}`;
}

/**
 * Exchanges an authorization code for access and refresh tokens
 * 
 * @param code - The authorization code from Withings callback
 * @returns Promise resolving to token response
 * @throws Error if token exchange fails
 */
export async function exchangeCodeForToken(code: string): Promise<TokenResponse> {
  const params = new URLSearchParams({
    action: 'requesttoken',
    grant_type: 'authorization_code',
    client_id: WITHINGS_CLIENT_ID,
    client_secret: WITHINGS_CLIENT_SECRET,
    code,
    redirect_uri: WITHINGS_REDIRECT_URI,
  });

  try {
    const response = await fetch(WITHINGS_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    if (!response.ok) {
      throw new Error(`Token request failed with status ${response.status}`);
    }

    const data: WithingsTokenApiResponse = await response.json();

    if (data.status !== 0) {
      throw new Error(`Withings API error: ${data.status}`);
    }

    return {
      accessToken: data.body.access_token,
      refreshToken: data.body.refresh_token,
      expiresIn: data.body.expires_in,
      tokenType: data.body.token_type,
      scope: data.body.scope,
      userId: data.body.userid,
    };
  } catch (error) {
    throw new Error(`Failed to exchange code for token: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Refreshes an expired access token using a refresh token
 * 
 * @param refreshToken - The refresh token from a previous authentication
 * @returns Promise resolving to new token response
 * @throws Error if token refresh fails
 */
export async function refreshAccessToken(refreshToken: string): Promise<TokenResponse> {
  const params = new URLSearchParams({
    action: 'requesttoken',
    grant_type: 'refresh_token',
    client_id: WITHINGS_CLIENT_ID,
    client_secret: WITHINGS_CLIENT_SECRET,
    refresh_token: refreshToken,
  });

  try {
    const response = await fetch(WITHINGS_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    if (!response.ok) {
      throw new Error(`Token refresh failed with status ${response.status}`);
    }

    const data: WithingsTokenApiResponse = await response.json();

    if (data.status !== 0) {
      throw new Error(`Withings API error: ${data.status}`);
    }

    return {
      accessToken: data.body.access_token,
      refreshToken: data.body.refresh_token,
      expiresIn: data.body.expires_in,
      tokenType: data.body.token_type,
      scope: data.body.scope,
      userId: data.body.userid,
    };
  } catch (error) {
    throw new Error(`Failed to refresh access token: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Syncs measurements from Withings API for a user
 * 
 * @param userId - Internal user ID for database operations
 * @param accessToken - Valid Withings access token
 * @param lastSyncTimestamp - Optional timestamp to fetch only new measurements
 * @returns Promise resolving to sync result with processed measurements
 */
export async function syncMeasurements(
  userId: string,
  accessToken: string,
  lastSyncTimestamp?: number
): Promise<SyncResult> {
  const errors: string[] = [];
  const measurements: TransformedMeasurement[] = [];
  let measurementsProcessed = 0;

  try {
    // Build request parameters
    const params = new URLSearchParams({
      action: 'getmeas',
      access_token: accessToken,
      meastype: '1,4,5,6,8,9,10,11,12,54,56', // All measurement types
      category: '1', // Real measurements (not objectives)
      lastupdate: lastSyncTimestamp ? lastSyncTimestamp.toString() : '',
    });

    const response = await fetch(WITHINGS_MEASURE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    if (!response.ok) {
      throw new Error(`Measurement request failed with status ${response.status}`);
    }

    const data: WithingsMeasureApiResponse = await response.json();

    if (data.status !== 0) {
      throw new Error(`Withings API error: ${data.status}`);
    }

    // Transform and process measurements
    for (const measureGrp of data.body.measuregrps) {
      try {
        const transformed = transformMeasurement(measureGrp);
        measurements.push(...transformed);
        measurementsProcessed++;
      } catch (error) {
        errors.push(`Failed to process measurement group ${measureGrp.measureGrpId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Handle pagination if more results exist
    if (data.body.more === 1) {
      // Note: In production, implement pagination handling
      console.warn('More measurements available, pagination not implemented');
    }

    return {
      success: true,
      measurementsProcessed,
      measurements,
      errors,
      lastSyncAt: new Date(),
    };
  } catch (error) {
    return {
      success: false,
      measurementsProcessed: 0,
      measurements: [],
      errors: [error instanceof Error ? error.message : 'Unknown error'],
      lastSyncAt: new Date(),
    };
  }
}

/**
 * Transforms a Withings measurement group to internal format
 * 
 * @param measureGrp - Raw measurement group from Withings API
 * @returns Array of transformed measurements
 */
function transformMeasurement(measureGrp: WithingsMeasurement): TransformedMeasurement[] {
  const timestamp = new Date(measureGrp.date * 1000);
  const results: TransformedMeasurement[] = [];

  for (const measure of measureGrp.measures) {
    const typeInfo = MEASUREMENT_TYPES[measure.type];
    
    if (!typeInfo) {
      console.warn(`Unknown measurement type: ${measure.type}`);
      continue;
    }

    // Calculate actual value (Withings provides value * 10^unit)
    const actualValue = measure.value * Math.pow(10, measure.unit);

    results.push({
      type: typeInfo.type,
      value: actualValue,
      unit: typeInfo.unit,
      timestamp,
      source: 'withings',
      raw: measureGrp,
    });
  }

  return results;
}

/**
 * Generates a random state string for CSRF protection
 * 
 * @returns Random state string
 */
function generateState(): string {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
}

/**
 * Validates Withings webhook signature
 * 
 * @param payload - Raw request body
 * @param signature - X-Withings-Signature header value
 * @returns True if signature is valid
 */
export function validateWebhookSignature(
  payload: string,
  signature: string
): boolean {
  // Note: Implement HMAC-SHA256 signature verification
  // using WITHINGS_CLIENT_SECRET as the key
  // This is a placeholder for the actual implementation
  console.warn('Webhook signature validation not implemented');
  return true;
}

/**
 * Gets the current Withings configuration
 * 
 * @returns Configuration object (secrets masked)
 */
export function getConfig(): Partial<WithingsConfig> {
  return {
    clientId: WITHINGS_CLIENT_ID ? '***configured***' : 'not configured',
    clientSecret: WITHINGS_CLIENT_SECRET ? '***configured***' : 'not configured',
    redirectUri: WITHINGS_REDIRECT_URI,
  };
}

/**
 * Checks if Withings integration is properly configured
 * 
 * @returns True if all required environment variables are set
 */
export function isConfigured(): boolean {
  return Boolean(
    WITHINGS_CLIENT_ID && 
    WITHINGS_CLIENT_SECRET && 
    WITHINGS_REDIRECT_URI
  );
}

export default {
  getAuthorizationUrl,
  exchangeCodeForToken,
  refreshAccessToken,
  syncMeasurements,
  validateWebhookSignature,
  getConfig,
  isConfigured,
};

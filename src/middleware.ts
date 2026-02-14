import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { validateSession, type SessionPayload } from '@/lib/auth/session';
import { UserRole } from '@/types';

/**
 * Next.js Middleware for Route Protection
 * 
 * Handles authentication and authorization for:
 * - Page routes (doctor, patient, admin dashboards)
 * - API routes (role-based access control)
 * - Public routes (no authentication required)
 */

// ============================================
// ROUTE CONFIGURATION
// ============================================

/**
 * Public routes that don't require authentication
 */
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/register',
];

/**
 * Route prefixes that are publicly accessible
 */
const PUBLIC_ROUTE_PREFIXES = [
  '/invite/',
  '/api/auth/',
];

/**
 * Role-based route group protection
 * Maps route group prefixes to required roles
 */
const PROTECTED_ROUTE_GROUPS: Record<string, UserRole> = {
  '/(doctor)': UserRole.DOCTOR,
  '/(patient)': UserRole.PATIENT,
  '/(admin)': UserRole.ADMIN,
};

/**
 * API route protection configuration
 * Maps API route prefixes to required roles
 */
const PROTECTED_API_ROUTES: Record<string, UserRole> = {
  '/api/doctor': UserRole.DOCTOR,
  '/api/patient': UserRole.PATIENT,
  '/api/admin': UserRole.ADMIN,
};

/**
 * Dashboard routes for each role (for redirects)
 */
const ROLE_DASHBOARDS: Record<UserRole, string> = {
  [UserRole.DOCTOR]: '/doctor',
  [UserRole.PATIENT]: '/patient',
  [UserRole.ADMIN]: '/admin',
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Check if a path is a public route
 */
function isPublicRoute(pathname: string): boolean {
  // Check exact matches
  if (PUBLIC_ROUTES.includes(pathname)) {
    return true;
  }

  // Check prefix matches
  for (const prefix of PUBLIC_ROUTE_PREFIXES) {
    if (pathname.startsWith(prefix)) {
      return true;
    }
  }

  return false;
}

/**
 * Check if a path is an API route
 */
function isApiRoute(pathname: string): boolean {
  return pathname.startsWith('/api/');
}

/**
 * Get the required role for a page route
 * Returns null if no role is required (public or untracked route)
 */
function getRequiredRoleForPageRoute(pathname: string): UserRole | null {
  // Check for route group patterns in the pathname
  // Note: Next.js route groups like (doctor) are not visible in the URL
  // We need to check the actual URL patterns after the route group
  
  // Doctor routes
  if (pathname.startsWith('/doctor') || pathname.match(/^\/\([^)]+\)\/doctor/)) {
    return UserRole.DOCTOR;
  }
  
  // Patient routes
  if (pathname.startsWith('/patient') || pathname.match(/^\/\([^)]+\)\/patient/)) {
    return UserRole.PATIENT;
  }
  
  // Admin routes
  if (pathname.startsWith('/admin') || pathname.match(/^\/\([^)]+\)\/admin/)) {
    return UserRole.ADMIN;
  }

  return null;
}

/**
 * Get the required role for an API route
 */
function getRequiredRoleForApiRoute(pathname: string): UserRole | null {
  for (const [prefix, role] of Object.entries(PROTECTED_API_ROUTES)) {
    if (pathname.startsWith(prefix)) {
      return role;
    }
  }
  return null;
}

/**
 * Extract access token from cookies
 */
function getAccessTokenFromCookies(request: NextRequest): string | null {
  // Try to get the access token from cookies
  const accessToken = request.cookies.get('accessToken')?.value;
  
  if (accessToken) {
    return accessToken;
  }

  // Fallback: Try Authorization header (for API calls)
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  return null;
}

/**
 * Validate the session and return the session payload
 */
function getSessionFromRequest(request: NextRequest): SessionPayload | null {
  const token = getAccessTokenFromCookies(request);
  
  if (!token) {
    return null;
  }

  return validateSession(token);
}

/**
 * Create a redirect response to the login page
 */
function redirectToLogin(request: NextRequest): NextResponse {
  const loginUrl = new URL('/login', request.url);
  
  // Store the original URL to redirect back after login
  loginUrl.searchParams.set('callbackUrl', request.nextUrl.pathname);
  
  return NextResponse.redirect(loginUrl);
}

/**
 * Create a redirect response to the appropriate dashboard
 */
function redirectToDashboard(role: UserRole): NextResponse {
  const dashboardUrl = new URL(ROLE_DASHBOARDS[role], process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000');
  return NextResponse.redirect(dashboardUrl);
}

/**
 * Create a JSON error response for API routes
 */
function createApiErrorResponse(message: string, statusCode: number): NextResponse {
  return NextResponse.json(
    { 
      error: message,
      statusCode,
      timestamp: new Date().toISOString(),
    },
    { status: statusCode }
  );
}

// ============================================
// MAIN MIDDLEWARE FUNCTION
// ============================================

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // Skip middleware for static files and Next.js internals
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.includes('.') // Static files
  ) {
    return NextResponse.next();
  }

  // Allow public routes without authentication
  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  // Get session information
  const session = getSessionFromRequest(request);

  // Handle API routes
  if (isApiRoute(pathname)) {
    return handleApiRoute(request, pathname, session);
  }

  // Handle page routes
  return handlePageRoute(request, pathname, session);
}

/**
 * Handle API route protection
 */
function handleApiRoute(
  request: NextRequest,
  pathname: string,
  session: SessionPayload | null
): NextResponse {
  const requiredRole = getRequiredRoleForApiRoute(pathname);

  // No role required for this API route (public API)
  if (!requiredRole) {
    return NextResponse.next();
  }

  // Not authenticated
  if (!session) {
    return createApiErrorResponse('Authentication required', 401);
  }

  // Check role authorization
  if (session.role !== requiredRole) {
    return createApiErrorResponse('Insufficient permissions', 403);
  }

  // Authorized - proceed with request
  return NextResponse.next();
}

/**
 * Handle page route protection
 */
function handlePageRoute(
  request: NextRequest,
  pathname: string,
  session: SessionPayload | null
): NextResponse {
  const requiredRole = getRequiredRoleForPageRoute(pathname);

  // No role required for this page route
  if (!requiredRole) {
    return NextResponse.next();
  }

  // Not authenticated - redirect to login
  if (!session) {
    return redirectToLogin(request);
  }

  // Check role authorization
  if (session.role !== requiredRole) {
    // User has wrong role - redirect to their appropriate dashboard
    const userRole = session.role as UserRole;
    
    // If the user's role is one we recognize, redirect to their dashboard
    if (Object.values(UserRole).includes(userRole)) {
      return redirectToDashboard(userRole);
    }
    
    // Unknown role - redirect to login
    return redirectToLogin(request);
  }

  // Authorized - proceed with request
  return NextResponse.next();
}

// ============================================
// MIDDLEWARE CONFIGURATION
// ============================================

/**
 * Configure which routes the middleware should run on
 * This matcher ensures the middleware runs on all routes except static files
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};

export default middleware;

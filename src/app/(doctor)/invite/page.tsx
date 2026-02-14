'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

interface PendingInvite {
  id: string;
  email: string;
  createdAt: string;
  expiresAt: string;
  status: 'pending' | 'accepted' | 'expired';
}

export default function DoctorInvitePage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);

  useEffect(() => {
    const fetchPendingInvites = async () => {
      try {
        // TODO: Replace with actual API call
        setPendingInvites([
          {
            id: '1',
            email: 'carlos.lopez@email.com',
            createdAt: '2024-02-10T14:30:00',
            expiresAt: '2024-02-24T14:30:00',
            status: 'pending',
          },
          {
            id: '2',
            email: 'ana.martinez@email.com',
            createdAt: '2024-02-08T09:15:00',
            expiresAt: '2024-02-22T09:15:00',
            status: 'pending',
          },
          {
            id: '3',
            email: 'roberto.sanchez@email.com',
            createdAt: '2024-01-25T11:00:00',
            expiresAt: '2024-02-08T11:00:00',
            status: 'expired',
          },
        ]);
      } catch {
        console.error('Failed to fetch pending invites');
      }
    };

    fetchPendingInvites();
  }, []);

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setGeneratedLink(null);

    if (!email) {
      setError('Please enter an email address');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);

    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to send invite');
      }

      const data = await response.json();
      
      // Generate invite link for display
      const inviteLink = `${window.location.origin}/invite?token=${data.token}`;
      setGeneratedLink(inviteLink);
      setSuccess(`Invitation sent to ${email}`);
      setEmail('');

      // Add to pending invites list
      setPendingInvites((prev) => [
        {
          id: data.id || Date.now().toString(),
          email,
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
        },
        ...prev,
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyLink = (link: string) => {
    navigator.clipboard.writeText(link);
    setSuccess('Link copied to clipboard!');
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleResendInvite = async (inviteId: string) => {
    // TODO: Implement resend functionality
    console.log('Resending invite:', inviteId);
    setSuccess('Invitation resent successfully!');
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleCancelInvite = async (inviteId: string) => {
    // TODO: Implement cancel functionality
    setPendingInvites((prev) => prev.filter((invite) => invite.id !== inviteId));
    setSuccess('Invitation cancelled');
    setTimeout(() => setSuccess(null), 3000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-100 text-amber-700';
      case 'accepted':
        return 'bg-emerald-100 text-emerald-700';
      case 'expired':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/doctor" className="hover:text-gray-700">
          Dashboard
        </Link>
        <span>/</span>
        <span className="text-gray-900">Invite Patients</span>
      </nav>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Invite Patients</h1>
        <p className="text-gray-500 mt-1">
          Send invitations to new patients to join your practice.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invite Form */}
        <div className="lg:col-span-1">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Send Invitation
            </h2>

            {/* Success Message */}
            {success && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                <p className="text-sm text-emerald-700">{success}</p>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <form onSubmit={handleSendInvite} className="space-y-4">
              <div>
                <label htmlFor="email" className="label">
                  Patient Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input"
                  placeholder="patient@example.com"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn btn-primary"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Sending...
                  </span>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                    Send Invitation
                  </>
                )}
              </button>
            </form>

            {/* Generated Link */}
            {generatedLink && (
              <div className="mt-6 p-4 rounded-lg bg-gray-50 border border-gray-200">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Invitation Link
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={generatedLink}
                    readOnly
                    className="input text-sm"
                  />
                  <button
                    onClick={() => handleCopyLink(generatedLink)}
                    className="btn btn-secondary px-3"
                    title="Copy link"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  This link expires in 14 days. Share it with your patient directly.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Pending Invites List */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                Pending Invitations
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Manage your sent invitations
              </p>
            </div>

            {pendingInvites.length === 0 ? (
              <div className="p-12 text-center">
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
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <p className="text-gray-500">No pending invitations</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {pendingInvites.map((invite) => (
                  <div
                    key={invite.id}
                    className="p-6 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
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
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{invite.email}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(
                                invite.status
                              )}`}
                            >
                              {invite.status}
                            </span>
                            <span className="text-xs text-gray-400">
                              Sent: {new Date(invite.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {invite.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleResendInvite(invite.id)}
                              className="btn btn-secondary text-sm py-1.5"
                            >
                              Resend
                            </button>
                            <button
                              onClick={() => handleCancelInvite(invite.id)}
                              className="btn btn-ghost text-sm py-1.5 text-red-600 hover:bg-red-50"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {invite.status === 'expired' && (
                          <button
                            onClick={() => handleResendInvite(invite.id)}
                            className="btn btn-secondary text-sm py-1.5"
                          >
                            Resend
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
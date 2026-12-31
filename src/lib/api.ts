// API Service Layer for MySmash Frontend
// Session-based authentication (cookies) - No JWT token management needed

import axios, { AxiosInstance } from 'axios';

// Use relative /api path in dev so requests go through the Vite proxy (same-origin).
// This avoids COEP (Cross-Origin-Embedder-Policy) blocking cross-origin fetches,
// which Vite enables globally for FFmpeg.wasm SharedArrayBuffer support.
// VITE_API_URL can override this for production deployments where frontend and backend
// are on different domains.
let API_BASE_URL: string;

if (import.meta.env.VITE_API_URL) {
    // Production: explicit full URL provided
    API_BASE_URL = import.meta.env.VITE_API_URL.replace(/\/$/, '');
    if (!API_BASE_URL.endsWith('/api')) {
        API_BASE_URL = `${API_BASE_URL}/api`;
    }
} else {
    // Development: use relative path → goes through Vite proxy → same-origin → no COEP issues
    API_BASE_URL = '/api';
}

const api: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,  // CRITICAL: Enable session cookies for authentication
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Converts a Bunny CDN thumbnail URL to its proxied equivalent.
 * Ex: https://vz-9b857324-07d.b-cdn.net/video-id/thumbnail.jpg
 *  -> https://api.spovio.net/api/proxy/bunny-thumbnail/9b857324-07d/video-id/thumbnail.jpg
 */
export const API_DOMAIN = API_BASE_URL.replace(/\/api\/?$/, '');

export const getBunnyThumbnailUrl = (bunnyCdnUrl: string): string => {
    if (!bunnyCdnUrl) return '';
    const match = bunnyCdnUrl.match(/https?:\/\/(?:vz-)?([^.]+(?:\.[^.]+)*)?\.b-cdn\.net\/([^/?#]+)\/([^?#]+)/);
    if (match) {
        const libId = match[1];   // e.g. "9b857324-07d"
        const vidId = match[2];   // e.g. "963155c0-..."
        const filename = match[3]; // e.g. "thumbnail.jpg"
        return `${API_DOMAIN}/api/proxy/bunny-thumbnail/${libId}/${vidId}/${filename}`;
    }
    return bunnyCdnUrl; // Fallback to original URL
};

/**
 * Builds the URL for a video thumbnail given backend video data.
 * Handles: proxied paths, static paths, Bunny video IDs.
 */
export const getVideoThumbnailUrl = (video: {
    thumbnail_url?: string | null;
    bunny_video_id?: string | null;
}, fallback = 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=400'): string => {
    const { thumbnail_url, bunny_video_id } = video;

    // Already a proxied path -> use absolute URL pointing to API domain
    if (thumbnail_url?.startsWith('/api/proxy/')) {
        return `${API_DOMAIN}${thumbnail_url}`;
    }

    // Full Bunny CDN URL -> convert to proxy path
    if (thumbnail_url?.includes('.b-cdn.net')) {
        return getBunnyThumbnailUrl(thumbnail_url);
    }

    // Local static thumbnail path
    if (thumbnail_url) {
        return getAssetUrl(thumbnail_url);
    }

    // Fallback: build from bunny_video_id (hardcoded library ID from Bunny account)
    if (bunny_video_id) {
        return `${API_DOMAIN}/api/proxy/bunny-thumbnail/9b857324-07d/${bunny_video_id}/thumbnail.jpg`;
    }

    return fallback;
};

export const getAssetUrl = (path: string): string => {
    if (!path) return '';

    // Already a proxied path -> use absolute URL pointing to API domain
    if (path.startsWith('/api/proxy/')) {
        return `${API_DOMAIN}${path}`;
    }

    // Full external URL -> return as-is
    if (path.startsWith('http')) {
        return path;
    }

    let cleanPath = path.startsWith('/') ? path.slice(1) : path;

    // Static assets: avatars, overlays, thumbnails
    if (cleanPath.includes('uploads/avatars/') || cleanPath.includes('static/avatars/')) {
        const filename = cleanPath.split('/').pop();
        return `${API_BASE_URL}/static/avatars/${filename}`;
    }
    if (cleanPath.includes('static/overlays/')) {
        const filename = cleanPath.split('/').pop();
        return `${API_BASE_URL}/static/overlays/${filename}`;
    }
    if (cleanPath.includes('static/thumbnails/') || cleanPath.includes('static\\thumbnails\\')) {
        const filename = cleanPath.split(/[/\\]/).pop();
        return `${API_BASE_URL}/static/thumbnails/${filename}`;
    }

    // Path already starts with api/ -> avoid double-prefixing
    if (cleanPath.startsWith('api/')) {
        return `${API_BASE_URL.replace('/api', '')}/${cleanPath}`;
    }

    return `${API_BASE_URL}/${cleanPath}`;
};

let isRedirecting = false;

// Request interceptor - Add JWT token if available
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);


api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        if (error.response?.status === 401) {
            // CRITICAL: Clean up stale session immediately on 401
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('spovio_cached_videos');

            if (error.config?.url?.includes('/auth/me')) {
                return Promise.reject(error);
            }

            const publicRoutes = [
                '/login', '/register', '/auth', '/super-secret-login', '/forgot-password',
                '/reset-password', '/verify-email', '/google-auth-callback',
                '/about', '/contact', '/ai-features', '/how-it-works'
            ];

            const isHomePage = window.location.pathname === '/';
            const isPublicRoute = isHomePage || publicRoutes.some(route => window.location.pathname.startsWith(route));

            if (!isRedirecting && !isPublicRoute) {
                isRedirecting = true;
                console.warn('[API] Session expired (401) - Cleared localStorage and redirecting to /auth');
                window.location.href = '/auth';
                setTimeout(() => {
                    isRedirecting = false;
                }, 1500);
            }
        }
        return Promise.reject(error);
    }
);

// Authentication Service
// Alerte « nos CGU ont changé » + consentements (enregistrés côté serveur, une seule fois par compte)
export const termsNoticeService = {
    get: () => api.get<{ required: boolean; version: string; cgu_accepted: boolean; marketing_consent: boolean }>('/auth/terms-notice'),
    accept: () => api.post<{ required: boolean }>('/auth/terms-notice/accept'),
};

export const authService = {
    register: (userData: any) => api.post('/auth/register', userData),
    login: (credentials: any) => api.post('/auth/login', credentials),
    superAdminLogin: (credentials: any) => api.post('/auth/super-admin/login', credentials),
    superAdminVerify2FA: (data: any) => api.post('/auth/super-admin/verify-2fa', data),
    superAdminSetup2FA: (data: any) => api.post('/auth/super-admin/setup-2fa', data),
    updateProfile: (data: any) => api.put('/auth/update-profile', data),
    exportMyData: () => api.get('/account/export', { responseType: 'blob' }),
    deleteMyAccount: (data: { confirm: string; password?: string; two_factor_code?: string }) => api.post('/account/delete', data),
    completeProfile: (data: any) => api.post('/auth/complete-profile', data),
    updateClubInfo: (data: FormData) => api.put('/clubs/info', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    updateAvatar: (data: FormData) => api.post('/auth/upload-avatar', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    updatePassword: (data: any) => api.post('/auth/change-password', data),
    logout: () => api.post('/auth/logout'),
    getCurrentUser: () => api.get('/auth/me'),
    verifyEmail: (email: string, code: string) => api.post('/auth/verify-email', { email, code }),
    resendVerificationCode: (email: string) => api.post('/auth/resend-verification', { email }),
    getGoogleAuthUrl: (params?: { court_qr?: string; share_token?: string }) => api.get('/auth/google-auth-url', { params }),
    googleAuthenticate: (token: string) => api.post('/auth/google/authenticate', { token }),
    // uploadAvatar: reused above as updateAvatar
    forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
    resetPassword: (token: string, newPassword: string) => api.post('/auth/reset-password', { token, new_password: newPassword }),
};

export interface ServeSegment {
    num: number;
    label: string;
    team: 'near' | 'far' | string;
    source?: string;
    serve_time: string;
    hit_time?: string;
    end_time: string;
    start_sec: number;
    hit_sec?: number | null;
    end_sec: number;
    duration_s: number;
    ended_by: string;
    exchange?: boolean;
    ball_frames?: number | null;
    ready_frame?: number | null;
    start_frame?: number | null;
    end_frame?: number | null;
}

export interface VideoSegmentsSummary {
    total_rallies: number;
    near_serves: number;
    far_serves: number;
    avg_rally_duration_sec: number;
    longest_rally_sec: number;
    shortest_rally_sec: number;
    total_active_play_sec: number;
    breaks_count: number;
}

export interface VideoSegmentsResponse {
    success: boolean;
    video_id: number;
    has_segments: boolean;
    analysis_id?: number | null;
    status?: string;
    serves: ServeSegment[];
    summary?: VideoSegmentsSummary | null;
    video_meta?: {
        resolution?: string;
        fps?: number;
        duration_seconds?: number;
        total_frames?: number;
        [key: string]: any;
    } | null;
}

// Video Service
export const videoService = {
    getMyVideos: () => api.get(`/videos/my-videos?_t=${Date.now()}`),
    getVideoSegments: (videoId: string | number) => api.get<VideoSegmentsResponse>(`/videos/${videoId}/segments`),
    startRecording: (data: any) => api.post('/videos/record', data),
    stopRecording: (data: any) => api.post('/videos/stop-recording', data),
    unlockVideo: (videoId: string) => api.post(`/videos/${videoId}/unlock`),
    getVideo: (videoId: string) => api.get(`/videos/${videoId}`),
    shareVideo: (videoId: string, platform: string) => api.post(`/videos/${videoId}/share`, { platform }),
    buyCredits: (purchaseData: any) => api.post('/players/credits/buy', purchaseData),
    getCreditPackages: () => api.get('/players/credits/packages'),
    getPaymentMethods: () => api.get('/players/credits/payment-methods'),
    getCreditsHistory: () => api.get('/players/credits/history'),
    scanQrCode: (qrCode: string) => api.post('/videos/qr-scan', { qr_code: qrCode }),
    getCameraStream: (courtId: string) => api.get(`/videos/courts/${courtId}/camera-stream`),
    getCourtsForClub: (clubId: string) => api.get(`/videos/clubs/${clubId}/courts`),
    updateVideo: (videoId: string, data: any) => api.put(`/videos/${videoId}`, data),
    deleteVideo: (videoId: string) => api.delete(`/videos/${videoId}`),
    getRecordingStatus: (recordingId: string) => api.get(`/videos/recording/${recordingId}/status`),
    stopRecordingById: (recordingId: string, data: any) => api.post(`/videos/recording/${recordingId}/stop`, data),
    getAvailableCourts: () => api.get('/videos/courts/available'),
    downloadVideo: (videoId: string) => api.get(`/videos/download/${videoId}`, { responseType: 'blob' }),
    getClubCourtsForPlayers: (clubId: string) => api.get(`/recording/v3/clubs/${clubId}/courts?_t=${Date.now()}`),
    shareVideoWithUser: (videoId: string, recipientEmail: string, message: string) =>
        api.post(`/videos/${videoId}/share-with-user`, { recipient_email: recipientEmail, message }),
    getDownloadUrl: (videoId: string) => `${API_BASE_URL}/videos/${videoId}/download`,
    getSharedWithMe: () => api.get('/videos/shared-with-me'),
    removeSharedAccess: (sharedVideoId: string | number) => api.delete(`/videos/shared/${sharedVideoId}`),
    getMySharedVideos: () => api.get('/videos/my-shared-videos'),
    getVideoOverlays: (videoId: string) => api.get(`/videos/${videoId}/overlays`),
    getShareLink: (videoId: string) => api.post(`/videos/${videoId}/share-link`),
    claimShare: (videoId: string) => api.post(`/videos/${videoId}/claim-share`),
    resolveShareLink: (token: string) => api.get(`/videos/public/share-link/${token}`),
};

// Recording Service
export const recordingService = {
    startAdvancedRecording: (data: any) => api.post('/recording/v3/start', data),
    stopRecording: (recordingId: string) => api.post(`/recording/v3/stop/${recordingId}`),
    forceStopRecording: (recordingId: string) => api.post(`/recording/v3/force-stop/${recordingId}`),
    getMyActiveRecording: () => api.get('/recording/v3/my-active'),
    getClubActiveRecordings: () => api.get('/recording/v3/club/active'),
    getAvailableCourts: (clubId: string) => api.get(`/recording/v3/available-courts/${clubId}`),
    cleanupExpiredRecordings: () => api.post('/recording/v3/cleanup-expired'),
    getClubCourtsForPlayers: (clubId: string) => api.get(`/recording/v3/clubs/${clubId}/courts?_t=${Date.now()}`),
    getAllAvailableCourts: () => api.get('/recording/v3/available-courts'),
    startSimpleRecording: (data: any) => api.post('/recording/v3/start-simple', data),
};

// Player Service
export const playerService = {
    getAvailableClubs: () => api.get('/players/clubs/available'),
    followClub: (clubId: string) => api.post(`/players/clubs/${clubId}/follow`),
    unfollowClub: (clubId: string) => api.post(`/players/clubs/${clubId}/unfollow`),
    getFollowedClubs: () => api.get('/players/clubs/followed'),
};

// Support Service
export const supportService = {
    createMessage: (data: any) => api.post('/support/messages', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getMyMessages: () => api.get('/support/messages'),
    getAllMessages: (params: any) => api.get('/support/admin/messages', { params }),
    updateMessage: (messageId: string, data: any) => api.patch(`/support/admin/messages/${messageId}`, data),
    removeVideoForRequest: (messageId: string | number, data: any = {}) => api.post(`/support/admin/messages/${messageId}/remove-video`, data),
};

// Notification Service
export const notificationService = {
    getMyNotifications: () => api.get('/notifications'),
    markAsRead: (id: string) => api.post(`/notifications/${id}/mark-read`),
    markAllAsRead: () => api.post('/notifications/mark-all-read'),
    deleteNotification: (id: string) => api.delete(`/notifications/${id}`),
};

// Club Service
export const clubService = {
    getDashboard: () => api.get('/clubs/dashboard'),
    getClubInfo: () => api.get('/clubs/info'),
    getCourts: () => api.get('/clubs/courts'),
    getClubVideos: () => api.get('/clubs/videos'),
    getAllClubs: () => api.get('/clubs/all'),
    getClubHistory: () => api.get('/clubs/history'),
    getFollowers: () => api.get('/clubs/followers'),
    updateProfile: (clubData: any) => api.put('/clubs/profile', clubData),
    stopRecording: (courtId: string) => api.post(`/clubs/courts/${courtId}/stop-recording`),
    cleanupExpiredSessions: () => api.post('/clubs/cleanup-expired-sessions'),
    buyCredits: (purchaseData: any) => api.post('/clubs/credits/buy', purchaseData),
    getCreditsHistory: () => api.get('/clubs/credits/history'),
    getCreditPackages: () => api.get('/clubs/credits/packages'),
    getPaymentMethods: () => api.get('/players/credits/payment-methods'),

    // Player Management
    updatePlayer: (playerId: string, playerData: any) => api.put(`/clubs/${playerId}`, playerData),
    addCreditsToPlayer: (playerId: string, credits: number) =>
        api.post(`/clubs/${playerId}/add-credits`, { credits }),

    // Follower Management (aliases for player management)
    updateFollower: (playerId: string, playerData: any) =>
        clubService.updatePlayer(playerId, playerData),
    addCreditsToFollower: (playerId: string, credits: number) =>
        clubService.addCreditsToPlayer(playerId, credits),
};

// Équipe du club (sous-admins) — gérée par le responsable du club
export type ClubTeamMember = {
    id: number;
    name: string;
    email: string;
    active: boolean;
    permissions: string[];
    created_at: string | null;
    last_login_at: string | null;
};

export const clubTeamService = {
    me: () => api.get('/club-team/me'),
    listMembers: () => api.get('/club-team/members'),
    addMember: (data: { first_name: string; last_name: string; password: string; permissions: string[] }) =>
        api.post('/club-team/members', data),
    updateMember: (id: number, data: { name?: string; permissions?: string[]; password?: string; active?: boolean }) =>
        api.patch(`/club-team/members/${id}`, data),
    deleteMember: (id: number) => api.delete(`/club-team/members/${id}`),
};

// Tutorial Service
export const tutorialService = {
    getStatus: () => api.get('/tutorial/status'),
    updateStep: (step: number) => api.post('/tutorial/step', { step }),
    complete: () => api.post('/tutorial/complete'),
    reset: () => api.post('/tutorial/reset'),
    skip: () => api.post('/tutorial/skip'),
};

// Analytics Service (for admin)
export const analyticsService = {
    getSystemHealth: () => api.get('/analytics/system-health'),
    getPlatformOverview: () => api.get('/analytics/platform-overview'),
    getUserGrowth: (timeframe: string = 'week') => api.get(`/analytics/user-growth?timeframe=${timeframe}`),
    getClubAdoption: (timeframe: string = 'month') => api.get(`/analytics/club-adoption?timeframe=${timeframe}`),
    getRevenueGrowth: (timeframe: string = 'month') => api.get(`/analytics/revenue-growth?timeframe=${timeframe}`),
    getUserEngagement: () => api.get('/analytics/user-engagement'),
    getTopClubs: (limit: number = 10) => api.get(`/analytics/top-clubs?limit=${limit}`),
    getFinancialOverview: () => api.get('/analytics/financial-overview'),
};

// Clip Service
export const clipService = {
    uploadDirectClip: (formData: FormData) => api.post('/clips/upload-direct', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getMyClips: () => api.get('/clips/my-clips'),
    createClip: (data: { video_id: string; start_time: number; end_time: number; title: string; description?: string }) =>
        api.post('/clips/create', data),
    getClip: (clipId: string) => api.get(`/clips/${clipId}`),
    getVideoClips: (videoId: string) => api.get(`/clips/video/${videoId}`),
    deleteClip: (clipId: string) => api.delete(`/clips/${clipId}`),
    shareClip: (clipId: string, platform?: string) =>
        api.post(`/clips/${clipId}/share`, platform ? { platform } : {}),
    downloadClip: (clipId: string) => api.get(`/clips/${clipId}/download`, { responseType: 'blob' }),
    trackDownload: (clipId: string) => api.post(`/clips/${clipId}/download`),
    getClipMeta: (clipId: string) => api.get(`/clips/${clipId}/meta`),
};

// Admin Service (Super Admin only)
export const adminService = {
    // User Management
    getAllUsers: () => api.get('/admin/users'),
    createUser: (userData: any) => api.post('/admin/users', userData),
    updateUser: (userId: string, userData: any) => api.put(`/admin/users/${userId}`, userData),
    deleteUser: (userId: string) => api.delete(`/admin/users/${userId}`),

    // Club Management
    getAllClubs: () => api.get('/admin/clubs'),
    createClub: (clubData: any) => api.post('/admin/clubs', clubData),
    updateClub: (clubId: string, clubData: any) => api.put(`/admin/clubs/${clubId}`, clubData),
    deleteClub: (clubId: string) => api.delete(`/admin/clubs/${clubId}`),

    // Court Management
    createCourt: (clubId: string, courtData: any) => api.post(`/admin/clubs/${clubId}/courts`, courtData),
    getClubCourts: (clubId: string) => api.get(`/admin/clubs/${clubId}/courts`),
    updateCourt: (courtId: string, courtData: any) => api.put(`/admin/courts/${courtId}`, courtData),
    deleteCourt: (courtId: string) => api.delete(`/admin/courts/${courtId}`),
    getAllCourts: () => api.get('/admin/courts'),

    // Video Management
    getAllVideos: () => api.get('/admin/videos'),
    getAllSharedVideos: () => api.get('/admin/shared-videos'),
    getAllClips: () => api.get('/admin/clips'),
    deleteSharedVideo: (sharedId: number) => api.delete(`/admin/shared-videos/${sharedId}`),
    deleteClip: (clipId: number) => api.delete(`/admin/clips/${clipId}`),
    updateSharedVideo: (sharedId: number, data: { message?: string; video_id?: number; shared_with_user_id?: number }) => 
        api.patch(`/admin/shared-videos/${sharedId}`, data),
    updateClip: (clipId: number, data: { title?: string; description?: string; bunny_video_id?: string; file_url?: string; storage_download_url?: string }) => 
        api.patch(`/admin/clips/${clipId}`, data),
    retryClip: (clipId: number) => api.post(`/admin/clips/${clipId}/retry`),
    reprocessStuckClips: () => api.post('/admin/clips/reprocess-stuck'),
    deleteVideo: (videoId: string, mode: 'local_only' | 'cloud_only' | 'local_and_cloud' = 'local_and_cloud') =>
        api.delete(`/admin/videos/${videoId}`, { data: { mode } }),
    archiveVideo: (videoId: number | string) =>
        api.post(`/admin/videos/${videoId}/archive`),

    // Video Upload Recovery
    retryBunnyUpload: (videoId: string) =>
        api.post(`/admin/videos/${videoId}/retry-bunny-upload`),
    updateBunnyUrl: (videoId: string, data: { bunny_video_id: string; bunny_url?: string }) =>
        api.patch(`/admin/videos/${videoId}/update-bunny-url`, data),
    createManualVideo: (data: {
        user_id: number;
        bunny_video_id: string;
        bunny_url?: string;
        title: string;
        description?: string;
        court_id?: number;
    }) => api.post('/admin/videos/create-manual', data),
    // video-2-cameras : match manuel à 2 caméras (deux vidéos Bunny liées)
    createManualPair: (data: {
        user_id: number;
        title: string;
        court_id: number;
        cam1_bunny_video_id: string;
        cam2_bunny_video_id: string;
        description?: string;
        duration?: number;
    }) => api.post<{ cam1_video_id: number; cam2_video_id: number; match_session_id: string }>('/admin/videos/create-manual-pair', data),

    // Email Verification Toggle
    toggleEmailVerified: (userId: string) => api.post(`/admin/users/${userId}/toggle-email-verified`),

    // Credits Management
    addCredits: (userId: string, credits: number) => api.post(`/admin/users/${userId}/credits`, { credits }),
    addCreditsToClub: (clubId: string, credits: number) => api.post(`/admin/clubs/${clubId}/credits`, { credits }),

    // Club History
    getAllClubsHistory: () => api.get('/admin/clubs/history/all'),

    // System Configuration
    getSystemConfig: () => api.get('/admin/config'),
    getBunnyCDNConfig: () => api.get('/admin/config/bunny-cdn'),
    updateBunnyCDNConfig: (config: any) => api.put('/admin/config/bunny-cdn', config),
    testBunnyCDN: (config: any) => api.post('/admin/config/test-bunny', config),

    // Logs Management
    getLogs: (params?: any) => api.get('/admin/logs', { params }),
    downloadLogs: () => api.get('/admin/logs/download', { responseType: 'blob' }),

    // Notifications Management
    getNotifications: () => api.get('/notifications'),
    markNotificationAsRead: (notificationId: string) => api.post(`/notifications/${notificationId}/mark-read`),
    markAllNotificationsAsRead: () => api.post('/notifications/mark-all-read'),

    // Credit Packages Management
    getCreditPackages: (type?: 'player' | 'club') => api.get(`/admin/credit-packages${type ? `?type=${type}` : ''}`),
    createCreditPackage: (packageData: any) => api.post('/admin/credit-packages', packageData),
    updateCreditPackage: (packageId: string, packageData: any) => api.put(`/admin/credit-packages/${packageId}`, packageData),
    deleteCreditPackage: (packageId: string) => api.delete(`/admin/credit-packages/${packageId}`),

    // Overlays Management
    uploadImage: (formData: FormData) => api.post('/admin/uploads/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getClubOverlays: (clubId: string) => api.get(`/admin/clubs/${clubId}/overlays`),
    createClubOverlay: (clubId: string, data: any) => api.post(`/admin/clubs/${clubId}/overlays`, data),
    updateClubOverlay: (clubId: string, overlayId: string, data: any) =>
        api.put(`/admin/clubs/${clubId}/overlays/${overlayId}`, data),
    deleteClubOverlay: (clubId: string, overlayId: string) =>
        api.delete(`/admin/clubs/${clubId}/overlays/${overlayId}`),
    uploadOverlayImage: (clubId: string, formData: FormData) =>
        api.post(`/admin/clubs/${clubId}/overlays/upload`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }),

    // Recovery Management
    getRecoveryRequests: () => api.get('/recovery/requests'),

    // Logo & Avatar Management
    uploadClubLogo: (clubId: string, formData: FormData) =>
        api.post(`/admin/clubs/${clubId}/upload-logo`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }),
    deleteClubLogo: (clubId: string) => api.delete(`/admin/clubs/${clubId}/logo`),
    uploadUserAvatar: (userId: string, formData: FormData) =>
        api.post(`/admin/users/${userId}/upload-avatar`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }),
    deleteUserAvatar: (userId: string) => api.delete(`/admin/users/${userId}/avatar`),
};

// Settings Service
export const settingsService = {
    getSettings: () => api.get('/settings'),
    updateSettings: (settings: any) => api.put('/settings', settings),
};

// Recovery Service
export const recoveryService = {
    reportIssue: (data: { court_id: number; match_start: string; match_end: string; description?: string }) =>
        api.post('/recovery/report', data),
    getRequests: () => api.get('/recovery/requests'), // Admin only endpoint, but grouped here for context or can stay in adminService
};

//  AI Match Analysis Service (AI Worker)
export type AIAnalysisMode = 'serves' | 'full';

export interface AIMatchAnalysis {
    id: number;
    match_id: string;
    video_id?: number | null;
    court_id?: number | null;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    analysis_mode?: AIAnalysisMode;
    assigned_instance_id?: string | null;
    s3_bucket?: string | null;
    s3_key?: string | null;
    cam2_s3_key?: string | null;
    video_url?: string | null;
    cam2_video_url?: string | null;
    stats?: {
        total_rallies?: number;
        total_hits?: number;
        total_bounces?: number;
        longest_rally_hits?: number;
        avg_rally_duration_sec?: number;
        court_coverage?: {
            team_a_distance_km?: number;
            team_b_distance_km?: number;
        };
        [key: string]: any;
    } | null;
    video_meta?: {
        resolution?: string;
        fps?: number;
        duration_seconds?: number;
        total_frames?: number;
        [key: string]: any;
    } | null;
    error_message?: string | null;
    created_at?: string | null;
    started_at?: string | null;
    completed_at?: string | null;
}

export const aiAnalysisService = {
    getAnalyses: (limit = 50) => api.get<{ success: boolean; analyses: AIMatchAnalysis[]; total: number }>(`/ai/results?limit=${limit}`),
    triggerTest: (data?: {
        match_id?: string;
        s3_key?: string;
        cam2_s3_key?: string;
        cam2_video_url?: string;
        s3_bucket?: string;
        analysis_mode?: AIAnalysisMode;
    }) => api.post('/ai/trigger-test', data || {}),
    analyzeVideo: (videoId: string | number, analysisMode: AIAnalysisMode = 'serves') =>
        api.post<{ success: boolean; message: string; analysis?: AIMatchAnalysis; assigned_instance_id?: string | null }>(
            `/ai/analyze-video/${videoId}`,
            { analysis_mode: analysisMode }
        ),
    deleteAnalysis: (id: number) => api.delete(`/ai/results/${id}`),
};

// ---------------------------------------------------------------------------
// Organisateurs : gestion par le super admin + terrains de l'organisateur
// ---------------------------------------------------------------------------
export type OrganizerCourt = { id: number; name: string; club_id: number; club_name: string | null; cameras: number; has_ai?: boolean; liveUrl?: string | null };
export type AdminOrganizer = {
    id: number; name: string; email: string; phone_number: string | null;
    status: 'active' | 'suspended' | string; credits_balance: number;
    created_at: string | null; last_login_at: string | null; courts: OrganizerCourt[]; ai_enabled: boolean;
};
export type AvailableClub = {
    id: number; name: string; address: string | null;
    courts: (OrganizerCourt & { assigned_to: { id: number; name: string }[] })[];
};
export type CreditHistoryItem = { id: number; amount: number; reason: string | null; created_at: string | null };

export const organizerAdminService = {
    list: () => api.get<{ organizers: AdminOrganizer[] }>('/admin/organizers'),
    create: (data: { name: string; email: string; password: string; phone_number?: string }) =>
        api.post<{ organizer: AdminOrganizer }>('/admin/organizers', data),
    update: (id: number, data: { name?: string; email?: string; phone_number?: string; status?: 'active' | 'suspended'; ai_enabled?: boolean }) =>
        api.patch<{ organizer: AdminOrganizer }>(`/admin/organizers/${id}`, data),
    setPassword: (id: number, password: string) => api.post(`/admin/organizers/${id}/password`, { password }),
    remove: (id: number) => api.delete(`/admin/organizers/${id}`),
    availableCourts: () => api.get<{ clubs: AvailableClub[] }>('/admin/organizers/available-courts'),
    setCourts: (id: number, courtIds: number[]) =>
        api.put<{ organizer: AdminOrganizer }>(`/admin/organizers/${id}/courts`, { court_ids: courtIds }),
    changeCredits: (id: number, amount: number, reason?: string) =>
        api.post<{ organizer: AdminOrganizer }>(`/admin/organizers/${id}/credits`, { amount, reason }),
    creditsHistory: (id: number) => api.get<{ history: CreditHistoryItem[] }>(`/admin/organizers/${id}/credits`),
};

export type OrganizerMatchInput = {
    court_id: number; date: string; start: number; duration?: number; phase?: string; launch_mode?: 'auto' | 'manual'; ai_requested?: boolean;
    team_a: { name?: string; players: { first_name: string; last_name: string; email: string }[] };
    team_b: { name?: string; players: { first_name: string; last_name: string; email: string }[] };
};
export type OrganizerMatchPatch = Partial<{
    court_id: number; date: string; start: number; duration: number; phase: string; status: string;
    launch_mode: 'auto' | 'manual'; ai_requested: boolean; sets: [number, number][];
    history: { time: string; label: string }[]; recording_start: number;
    team_a: OrganizerMatchInput['team_a']; team_b: OrganizerMatchInput['team_b'];
}>;
export type OrganizerRecordingConfig = { enabled: boolean; auto: boolean; max_minutes: number; manual_max_minutes?: number; extend_max_step: number; cost: number };
type MatchT = import('@/lib/tournament/types').Match;

export type ReplayVideo = {
    id: number; title: string; duration: number | null; file_url: string | null; bunny_video_id: string | null;
    thumbnail_url: string | null; processing_status: string | null; is_expired: boolean; camera_index: number | null;
    file_size: number | null; created_at: string | null; recorded_at: string | null;
    ai_status?: string | null; ai_analytics_requested?: boolean; part?: number; part_court?: string;
};
    // parties (changement de terrain)};
export type DeliveryEntry = { status: 'sent' | 'created' | 'error'; user_id?: number; mail?: 'smtp' | 'outbox' | 'failed'; at?: string; error?: string ;tries?: number; resent?: boolean };
export type OrganizerReplay = MatchT & {
    videos: ReplayVideo[]; sharedWith: string[];
    delivery: Record<string, DeliveryEntry>; deliveryState: 'none' | 'sending' | 'partial' | 'done';
};
export type ReplaysPage = {
    replays: OrganizerReplay[]; total: number; page: number; pages: number; per_page: number;
    auto_send: boolean; mail_mode: 'outbox' | 'smtp' | string;
};
// Joueurs de l'organisateur (onglet « Joueurs » et liste déroulante dans « Ajouter un match »)
export type OrganizerPlayer = {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
    birth_date: string | null;
    age: number | null;
    photo_url: string | null;
    created_at: string | null;
};
export type OrganizerPlayerInput = { first_name?: string; last_name?: string; email: string; phone?: string; birth_date?: string };

export const organizerService = {
    
    getMyCourts: () => api.get<{ courts: OrganizerCourt[]; credits_balance: number; ai_enabled: boolean }>('/organizer/courts'),
    listMatches: (params?: { from?: string; to?: string }) =>
        api.get<{ matches: MatchT[]; recording: OrganizerRecordingConfig }>('/organizer/matches', { params }),
    createMatch: (data: OrganizerMatchInput) =>
        api.post<{ match: MatchT }>('/organizer/matches', data),
    updateMatch: (id: string | number, data: OrganizerMatchPatch) =>
        api.patch<{ match: MatchT }>(`/organizer/matches/${id}`, data),
    deleteMatch: (id: string | number) => api.delete(`/organizer/matches/${id}`),
    // Joueurs de l'organisateur
    listPlayers: (q?: string) => api.get<{ players: OrganizerPlayer[] }>('/organizer/players', { params: q ? { q } : {} }),
    createPlayer: (data: OrganizerPlayerInput) => api.post<{ player: OrganizerPlayer }>('/organizer/players', data),
    updatePlayer: (id: number, data: Partial<OrganizerPlayerInput> & { remove_photo?: boolean }) =>
        api.patch<{ player: OrganizerPlayer; matches_updated?: number }>(`/organizer/players/${id}`, data),
    deletePlayer: (id: number) => api.delete(`/organizer/players/${id}`),
    uploadPlayerPhoto: (id: number, file: File) => {
        const form = new FormData();
        form.append('photo', file);
        return api.post<{ player: OrganizerPlayer }>(`/organizer/players/${id}/photo`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    // Enregistrement réel (désactivé côté serveur tant que ORGANIZER_RECORDING_ENABLED=false)
        getFilmingCommitment: () => api.get('/organizer/filming-commitment'),
    acceptFilmingCommitment: () => api.post('/organizer/filming-commitment', { accept: true }),
    startRecording: (id: string | number) =>
        api.post<{ match: MatchT; credits_balance: number }>(`/organizer/matches/${id}/recording/start`, {}, { timeout: 90000 }),
    stopRecording: (id: string | number) =>
        api.post<{ match: MatchT; credits_balance: number }>(`/organizer/matches/${id}/recording/stop`, {}, { timeout: 60000 }),
    extendRecording: (id: string | number, minutes: number) =>
        api.post<{ match: MatchT; credits_balance: number }>(`/organizer/matches/${id}/recording/extend`, { minutes }),
         switchCourt: (id: string | number, courtId: number) =>
        api.post<{ match: MatchT; credits_balance: number }>(`/organizer/matches/${id}/recording/switch-court`, { court_id: courtId }, { timeout: 120000 }), 
    // Replays : vidéos des matchs enregistrés (10 par page)
        livePreview: (id: string | number, camera = 1) =>
        api.get<Blob>(`/organizer/matches/${id}/live.jpg`, { responseType: 'blob', params: { camera } }),
    listReplays: (params: { page?: number; from?: string; to?: string; q?: string; court_id?: number }) =>        api.get<ReplaysPage>('/organizer/replays', { params }),
       
    // Envoi aux 4 joueurs (crée les comptes manquants), renvoi d'email, suppression
    sendReplay: (id: string | number, emails?: string[]) =>
        api.post<{ replay: OrganizerReplay }>(`/organizer/replays/${id}/send`, emails ? { emails } : {}, { timeout: 120000 }),
    resendReplay: (id: string | number, email: string) =>
        api.post<{ replay: OrganizerReplay }>(`/organizer/replays/${id}/resend`, { email }),
    deleteReplay: (id: string | number) =>
        api.delete<{ message: string; deleted_videos: number }>(`/organizer/replays/${id}`),
        liveLink: (id: string | number) => api.post<{ url: string; token: string; has_stream: boolean }>(`/organizer/matches/${id}/live-link`),
    addRecipient: (id: string | number, email: string) => api.post<{ match: MatchT }>(`/organizer/matches/${id}/recipients`, { email }),
    removeRecipient: (id: string | number, email: string) => api.delete<{ match: MatchT }>(`/organizer/matches/${id}/recipients`, { data: { email } }),
    publicMatchLive: (token: string) => api.get<PublicMatchLive>(`/public/match-live/${token}`),
    joinMatchLive: (token: string) => api.post<{ joined: boolean }>(`/match-live/${token}/join`),
    inviteToLive: (token: string, email: string) => api.post<{ ok: boolean; mail: string | null }>(`/match-live/${token}/invite`, { email }),
    myLiveLink: () => api.post<{ url: string; token: string; has_stream: boolean; invited: string[] }>(`/my/live-link`),
    myLiveMatches: () => api.get<{ matches: { token: string; team_a: string; team_b: string; court: string; state: string; rec_started_at: number | null; live_url: string | null; date: string; start: string; invited: string[] }[] }>(`/my/live-matches`),
};
export type PublicMatchLive = { login_required?: boolean;
    state: 'live' | 'starting' | 'upcoming' | 'ended'; team_a: string; team_b: string; court: string;
    date: string; start: string; phase: string; live_url: string | null; rec_started_at: number | null;
};
export default api;

// Joueurs du match : qui est J1, J2, J3, J4 dans l'analyse IA
export type MatchPlayer = {
    slot: number; label: string; team: 'A' | 'B'; name: string;
    has_account: boolean; is_me: boolean; is_default_name: boolean;
};
export type MatchPlayersResponse = {
    video_id: number; sport: string; my_slot: number | null;
    can_edit_names: boolean; configured: boolean; players: MatchPlayer[];
};
export const matchPlayersService = {
    get: (videoId: string | number) => api.get<MatchPlayersResponse>(`/videos/${videoId}/players`),
    save: (videoId: string | number, data: Record<string, unknown>) =>
        api.put<MatchPlayersResponse>(`/videos/${videoId}/players`, data),
};

// Page Statistiques : mes chiffres sur un match analysé (place J1 à J4 choisie par le joueur)
export type PlayerMatchSummary = {
    id: number; title: string | null; court_name: string | null; venue: string | null; date: string | null;
    duration: number | null; slot: number; team: 'A' | 'B'; thumbnail_url: string | null; bunny_video_id: string | null;
    metrics: {
        overall_score: number | null; max_speed_kmh: number | null; distance_km: number | null; net_presence_pct: number | null;
        shots: number | null; coverage_pct: number | null; shot_speed_max_kmh: number | null; serve_total: number | null;
        first_serve_pct: number | null; points_won_pct: number | null;
    };
};

// AI Match Analytics : statistiques calculées par le moteur spovio-dataviewV2 (backend /api/ai-analytics)
type AIAnalyticsResponse = import('@/types/aiAnalytics').AnalyticsResponse;
export const aiMatchAnalyticsService = {
    get: (videoId: string | number, engine: 'rules' | 'ai' = 'rules', signal?: AbortSignal) =>
        api.get<AIAnalyticsResponse>(`/ai-analytics/${videoId}`, { signal, params: engine === 'ai' ? { engine } : undefined }),
    status: (videoId: string | number) =>
        api.get<{ video_id: number; available: boolean; can_upload: boolean }>(`/ai-analytics/${videoId}/status`),
    uploadCsv: (videoId: string | number, files: File[]) => {
        const form = new FormData();
        files.forEach((f) => form.append('files', f, f.name));
        return api.post<{ stored: boolean; players_detected: number }>(`/ai-analytics/${videoId}/csv`, form, {
            headers: { 'Content-Type': 'multipart/form-data' }, timeout: 300000,
        });
    },
    batchStatus: (videoIds: Array<string | number>) =>
        api.post<{ videos: Record<string, { available: boolean; my_slot: number | null }> }>(`/ai-analytics/batch-status`, { video_ids: videoIds }),
    mySummary: () => api.get<{ matches: PlayerMatchSummary[]; pending_setup: number }>(`/ai-analytics/me/summary`),
    // photos-joueurs-31-12 : photo de chaque joueur choisie par l'IA ({"1": "data:image/jpeg;base64,..."})
    playerPhotos: (videoId: string | number) =>
        api.get<{ video_id: number; photos: Record<string, string> }>(`/ai-analytics/${videoId}/player-photos`),
};

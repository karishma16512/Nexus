import api, { USE_MOCK_API } from './api';
import {
  INITIAL_LEARNING_PATHS,
  INITIAL_RESOURCES,
  REVIEW_STATUSES,
  REVIEWER_WEEKLY_ACTIVITY,
} from './mockData';

const RESOURCES_STORAGE_KEY = 'openpath_resources_v1';
const PATHS_STORAGE_KEY = 'openpath_learning_paths_v1';
const LEARNER_STATE_KEY = 'openpath_learner_state_v1';
const VALID_LEARNING_PATH_IDS = new Set(INITIAL_LEARNING_PATHS.map((path) => path.id));
const RETIRED_DEMO_RESOURCE_IDS = new Set(['res-112']);

const isVerifiedVideoUrl = (value) => {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'youtu.be') {
      return /^[\w-]{11}$/.test(url.pathname.slice(1));
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const videoId =
        url.pathname === '/watch'
          ? url.searchParams.get('v')
          : url.pathname.match(/^\/(?:embed|shorts)\/([\w-]{11})$/)?.[1];
      return Boolean(videoId && /^[\w-]{11}$/.test(videoId));
    }
    return host === 'vimeo.com' && /^\/\d+\/?$/.test(url.pathname);
  } catch {
    return false;
  }
};

const isDirectPdfUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && /\.pdf$/i.test(url.pathname);
  } catch {
    return false;
  }
};

const getResourceFormat = (resource) => {
  if (isVerifiedVideoUrl(resource.url)) return 'Video';
  if (isDirectPdfUrl(resource.url)) return 'PDF';
  if (resource.format === 'Article') return 'Article';
  return 'Website';
};

const normalizeResource = (resource) => ({
  ...resource,
  format: getResourceFormat(resource),
});

const loadResources = () => {
  try {
    const raw = localStorage.getItem(RESOURCES_STORAGE_KEY);
    if (!raw) {
      const resources = INITIAL_RESOURCES.map(normalizeResource);
      localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(resources));
      return resources;
    }
    const storedResources = JSON.parse(raw);
    if (!Array.isArray(storedResources)) {
      throw new Error('Saved resource data is invalid.');
    }

    const canonicalResources = new Map(INITIAL_RESOURCES.map((resource) => [resource.id, resource]));
    const activeStoredResources = storedResources.filter(
      (resource) => !RETIRED_DEMO_RESOURCE_IDS.has(resource.id)
    );
    const storedIds = new Set();
    const resources = activeStoredResources.map((resource) => {
      const canonical = canonicalResources.get(resource.id);
      storedIds.add(resource.id);
      const corrected = canonical
        ? {
            ...resource,
            ...canonical,
            status: resource.status,
            reviewedAt: resource.reviewedAt,
            reviewerName: resource.reviewerName,
            feedback: resource.feedback,
            title: canonical.title,
            description: canonical.description,
            url: canonical.url,
            language: canonical.language,
            format: canonical.format,
          }
        : resource;
      return normalizeResource(corrected);
    });
    resources.push(
      ...INITIAL_RESOURCES.filter((resource) => !storedIds.has(resource.id)).map(normalizeResource)
    );

    if (JSON.stringify(resources) !== JSON.stringify(storedResources)) {
      localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(resources));
    }
    return resources;
  } catch {
    return INITIAL_RESOURCES.map(normalizeResource);
  }
};

const saveResources = (items) => {
  localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(items));
};

const loadPaths = () => {
  try {
    const raw = localStorage.getItem(PATHS_STORAGE_KEY);
    if (raw) {
      const savedPaths = JSON.parse(raw);
      if (!Array.isArray(savedPaths)) {
        throw new Error('Saved learning paths are invalid.');
      }
    }
    localStorage.setItem(PATHS_STORAGE_KEY, JSON.stringify(INITIAL_LEARNING_PATHS));
    return INITIAL_LEARNING_PATHS;
  } catch {
    localStorage.setItem(PATHS_STORAGE_KEY, JSON.stringify(INITIAL_LEARNING_PATHS));
    return INITIAL_LEARNING_PATHS;
  }
};

const emptyLearnerState = () => ({
  bookmarks: [],
  enrolledPathIds: [],
  completedResourceIds: [],
  inProgressResourceIds: [],
  recentResourceIds: [],
  resourceProgressMap: {},
});

const getLearnerStateKey = (userId) => {
  if (!userId || typeof userId !== 'string') {
    throw new Error('A signed-in learner account is required to access learning data.');
  }
  return `${LEARNER_STATE_KEY}:${encodeURIComponent(userId)}`;
};

const loadLearnerState = (userId) => {
  const key = getLearnerStateKey(userId);
  const raw = localStorage.getItem(key);
  if (!raw) {
    const state = emptyLearnerState();
    localStorage.setItem(key, JSON.stringify(state));
    return state;
  }

  const state = JSON.parse(raw);
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    throw new Error('Saved learning data is invalid. Please clear the local OpenPath data and try again.');
  }

  const learnerState = {
    ...emptyLearnerState(),
    ...state,
    enrolledPathIds: (Array.isArray(state.enrolledPathIds) ? state.enrolledPathIds : []).filter(
      (id) => VALID_LEARNING_PATH_IDS.has(id)
    ),
  };
  if (JSON.stringify(learnerState) !== JSON.stringify(state)) {
    saveLearnerState(userId, learnerState);
  }
  return learnerState;
};

const saveLearnerState = (userId, state) => {
  const key = getLearnerStateKey(userId);
  localStorage.setItem(key, JSON.stringify(state));
};

export const resourceService = {
  async getApprovedResources(filters = {}) {
    if (!USE_MOCK_API) {
      const response = await api.get('/resources', { params: filters });
      return this.applyFilters(response.data.map(normalizeResource), filters);
    }

    const resources = loadResources().map(normalizeResource).filter(
      (r) => r.status === REVIEW_STATUSES.APPROVED
    );
    return this.applyFilters(resources, filters);
  },

  async unenrollFromPath(userId, pathId) {
    if (!USE_MOCK_API) {
      const response = await api.delete(`/learner/paths/${pathId}/enroll`);
      return response.data;
    }

    const state = loadLearnerState(userId);
    const updated = {
      ...state,
      enrolledPathIds: state.enrolledPathIds.filter((id) => id !== pathId),
    };
    saveLearnerState(userId, updated);
    return updated;
  },

  applyFilters(resources, filters = {}) {
    const {
      query = '',
      language = 'All',
      level = 'All',
      format = 'All',
      duration = 'All',
      downloadSize = 'All',
      lowBandwidthOnly = false,
      accessibility = [],
    } = filters;

    const q = query.trim().toLowerCase();
    const hasExactSubject = q
      ? resources.some((item) => item.subject?.trim().toLowerCase() === q)
      : false;

    return resources.map(normalizeResource).filter((item) => {
      if (q) {
        if (hasExactSubject && item.subject?.trim().toLowerCase() !== q) return false;
        const haystack =
          `${item.title} ${item.description} ${item.subject} ${item.category || ''} ${item.language}`.toLowerCase();
        if (!hasExactSubject && !haystack.includes(q)) return false;
      }

      if (language !== 'All' && item.language !== language) return false;
      if (level !== 'All' && item.level !== level) return false;
      if (format !== 'All' && item.format !== format) return false;
      if (format === 'Video' && !isVerifiedVideoUrl(item.url)) return false;
      if (format === 'PDF' && !isDirectPdfUrl(item.url)) return false;

      if (duration === 'under30' && item.durationMinutes >= 30) return false;
      if (duration === '30to60' && (item.durationMinutes < 30 || item.durationMinutes > 60))
        return false;
      if (duration === '60to180' && (item.durationMinutes <= 60 || item.durationMinutes > 180))
        return false;
      if (duration === 'over180' && item.durationMinutes <= 180) return false;

      const hasKnownDownloadSize =
        typeof item.downloadSizeMb === 'number' && Number.isFinite(item.downloadSizeMb);
      if (downloadSize === 'low' && (!hasKnownDownloadSize || item.downloadSizeMb > 5)) return false;
      if (
        downloadSize === 'medium' &&
        (!hasKnownDownloadSize || item.downloadSizeMb <= 5 || item.downloadSizeMb > 25)
      )
        return false;
      if (downloadSize === 'large' && (!hasKnownDownloadSize || item.downloadSizeMb <= 25)) return false;
      if (lowBandwidthOnly && item.lowBandwidthAvailable !== true) return false;

      if (accessibility.length > 0) {
        const meetsAll = accessibility.every((flag) => Boolean(item.accessibility?.[flag]));
        if (!meetsAll) return false;
      }

      return true;
    });
  },

  async getResourceById(id) {
    if (!USE_MOCK_API) {
      const response = await api.get(`/resources/${id}`);
      return normalizeResource(response.data);
    }

    const resources = loadResources();
    const found = resources.find((r) => r.id === id);
    if (!found) {
      throw new Error('Resource not found.');
    }
    return normalizeResource(found);
  },

  async getLearningPaths() {
    if (!USE_MOCK_API) {
      const response = await api.get('/learning-paths');
      return response.data;
    }

    const paths = loadPaths();
    const resources = loadResources();
    return paths.map((p) => ({
      ...p,
      resources: p.resourceIds
        .map((id) => resources.find((r) => r.id === id))
        .filter(Boolean),
    }));
  },

  async getLearnerState(userId) {
    if (!USE_MOCK_API) {
      const response = await api.get('/learner/state');
      return response.data;
    }
    return loadLearnerState(userId);
  },

  async toggleBookmark(userId, resourceId) {
    if (!USE_MOCK_API) {
      const response = await api.post(`/learner/bookmarks/${resourceId}`);
      return response.data;
    }

    const state = loadLearnerState(userId);
    const exists = state.bookmarks.includes(resourceId);
    const bookmarks = exists
      ? state.bookmarks.filter((id) => id !== resourceId)
      : [resourceId, ...state.bookmarks];

    const updated = { ...state, bookmarks };
    saveLearnerState(userId, updated);
    return updated;
  },

  async enrollInPath(userId, pathId) {
    if (!USE_MOCK_API) {
      const response = await api.post(`/learner/paths/${pathId}/enroll`);
      return response.data;
    }

    const state = loadLearnerState(userId);
    if (state.enrolledPathIds.includes(pathId)) {
      return state;
    }
    const updated = {
      ...state,
      enrolledPathIds: [...state.enrolledPathIds, pathId],
    };
    saveLearnerState(userId, updated);
    return updated;
  },

  async startResource(userId, resourceId) {
    if (!USE_MOCK_API) {
      const response = await api.post(`/learner/progress/${resourceId}/start`);
      return response.data;
    }

    const state = loadLearnerState(userId);
    const inProgress = state.completedResourceIds.includes(resourceId)
      ? state.inProgressResourceIds
      : Array.from(new Set([resourceId, ...state.inProgressResourceIds]));

    const recent = [
      resourceId,
      ...state.recentResourceIds.filter((id) => id !== resourceId),
    ].slice(0, 6);

    const existingPct = state.resourceProgressMap[resourceId] || 0;
    const updated = {
      ...state,
      inProgressResourceIds: inProgress,
      recentResourceIds: recent,
      resourceProgressMap: { ...state.resourceProgressMap, [resourceId]: existingPct },
    };
    saveLearnerState(userId, updated);
    return updated;
  },

  async updateResourceProgress(userId, resourceId, percentage) {
    if (!USE_MOCK_API) {
      const response = await api.patch(`/learner/progress/${resourceId}`, { percentage });
      return response.data;
    }

    const state = loadLearnerState(userId);
    const clamped = Math.max(0, Math.min(100, percentage));
    let completed = state.completedResourceIds.filter((id) => id !== resourceId);
    let inProgress = state.inProgressResourceIds.filter((id) => id !== resourceId);

    if (clamped >= 100) {
      completed = [resourceId, ...completed];
    } else if (clamped > 0) {
      inProgress = [resourceId, ...inProgress];
    }

    const recent = [
      resourceId,
      ...state.recentResourceIds.filter((id) => id !== resourceId),
    ].slice(0, 6);

    const updated = {
      ...state,
      completedResourceIds: completed,
      inProgressResourceIds: inProgress,
      recentResourceIds: recent,
      resourceProgressMap: {
        ...state.resourceProgressMap,
        [resourceId]: clamped,
      },
    };
    saveLearnerState(userId, updated);
    return updated;
  },

  // Contributor Endpoints
  async getContributorSubmissions(contributorId) {
    if (!USE_MOCK_API) {
      const response = await api.get('/contributor/submissions');
      return response.data;
    }

    const resources = loadResources();
    return contributorId ? resources.filter((resource) => resource.contributorId === contributorId) : [];
  },

  async getContributorActivity(contributorId) {
    if (!USE_MOCK_API) {
      const response = await api.get('/contributor/activity');
      return response.data;
    }

    const submissions = await this.getContributorSubmissions(contributorId);
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, index) => {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      const key = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
      return {
        key,
        month: monthDate.toLocaleString('en', { month: 'short' }),
        submitted: 0,
        approved: 0,
      };
    });
    const monthByKey = new Map(months.map((month) => [month.key, month]));

    submissions.forEach((submission) => {
      if (submission.status !== REVIEW_STATUSES.DRAFT && submission.submittedAt) {
        const submittedMonth = monthByKey.get(submission.submittedAt.slice(0, 7));
        if (submittedMonth) submittedMonth.submitted += 1;
      }

      if (submission.status === REVIEW_STATUSES.APPROVED && submission.reviewedAt) {
        const approvedMonth = monthByKey.get(submission.reviewedAt.slice(0, 7));
        if (approvedMonth) approvedMonth.approved += 1;
      }
    });

    return months.map(({ month, submitted, approved }) => ({ month, submitted, approved }));
  },

  async submitResource(payload, user, asDraft = false) {
    if (!USE_MOCK_API) {
      const response = await api.post('/contributor/resources', { ...payload, asDraft });
      return response.data;
    }

    const resources = loadResources();
    const today = new Date().toISOString().split('T')[0];

    if (payload.id) {
      const updatedList = resources.map((r) =>
        r.id === payload.id
          ? {
              ...r,
              ...payload,
              status: asDraft ? REVIEW_STATUSES.DRAFT : REVIEW_STATUSES.PENDING,
              submittedAt: today,
            }
          : r
      );
      saveResources(updatedList);
      return updatedList.find((r) => r.id === payload.id);
    }

    const newResource = {
      ...payload,
      id: `res-${Date.now().toString().slice(-4)}`,
      contributorId: user?.id || 'usr-contrib-1',
      contributorName: user?.name || 'Contributor',
      submittedAt: today,
      reviewedAt: null,
      reviewerName: null,
      status: asDraft ? REVIEW_STATUSES.DRAFT : REVIEW_STATUSES.PENDING,
      feedback: '',
    };

    saveResources([newResource, ...resources]);
    return newResource;
  },

  // Reviewer Endpoints
  async getAllSubmissionsForReview() {
    if (!USE_MOCK_API) {
      const response = await api.get('/reviewer/submissions');
      return response.data;
    }

    const resources = loadResources();
    return resources.filter((r) => r.status !== REVIEW_STATUSES.DRAFT);
  },

  async getReviewerActivity() {
    if (!USE_MOCK_API) {
      const response = await api.get('/reviewer/activity');
      return response.data;
    }
    return REVIEWER_WEEKLY_ACTIVITY;
  },

  async submitReviewDecision(resourceId, { decision, feedback, reviewerName, verifiedChecklist }) {
    if (!USE_MOCK_API) {
      const response = await api.post(`/reviewer/submissions/${resourceId}/decision`, {
        decision,
        feedback,
        verifiedChecklist,
      });
      return response.data;
    }

    const resources = loadResources();
    const today = new Date().toISOString().split('T')[0];
    const updatedList = resources.map((r) => {
      if (r.id !== resourceId) return r;
      return {
        ...r,
        status: decision,
        feedback: feedback.trim(),
        reviewedAt: today,
        reviewerName: reviewerName || 'Content Reviewer',
        verifiedChecklist: verifiedChecklist || r.accessibility,
      };
    });

    saveResources(updatedList);
    return updatedList.find((r) => r.id === resourceId);
  },
};

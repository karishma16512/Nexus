import api, { USE_MOCK_API } from './api';
import { ROLES } from './mockData';

const USERS_STORAGE_KEY = 'openpath_users_db';

const readMockUsers = () => {
  const raw = localStorage.getItem(USERS_STORAGE_KEY);
  if (!raw) return [];

  const users = JSON.parse(raw);
  if (!Array.isArray(users)) {
    throw new Error('Saved account data is invalid.');
  }
  return users;
};

const writeMockUsers = (users) => {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

const updateReviewerStatus = (reviewerId, approvalStatus) => {
  const users = readMockUsers();
  const reviewer = users.find((user) => user.id === reviewerId && user.role === ROLES.REVIEWER);
  if (!reviewer) {
    throw new Error('Reviewer request was not found.');
  }
  if (reviewer.approvalStatus !== 'PENDING') {
    throw new Error('This reviewer request has already been processed.');
  }

  const updatedUsers = users.map((user) =>
    user.id === reviewerId ? { ...user, approvalStatus } : user
  );
  writeMockUsers(updatedUsers);
  return updatedUsers.find((user) => user.id === reviewerId);
};

export const adminService = {
  async getDashboardSummary() {
    if (!USE_MOCK_API) {
      const response = await api.get('/admin/dashboard/summary');
      return response.data;
    }

    const users = readMockUsers();
    const reviewers = users.filter((user) => user.role === ROLES.REVIEWER);
    return {
      totalLearners: users.filter((user) => user.role === ROLES.LEARNER).length,
      totalContributors: users.filter((user) => user.role === ROLES.CONTRIBUTOR).length,
      totalReviewers: reviewers.length,
      pendingReviewerApprovals: reviewers.filter(
        (user) => user.approvalStatus === 'PENDING'
      ).length,
    };
  },

  async getReviewerRequests() {
    if (!USE_MOCK_API) {
      const response = await api.get('/admin/reviewer-requests');
      return response.data;
    }

    return readMockUsers().filter(
      (user) => user.role === ROLES.REVIEWER && user.approvalStatus === 'PENDING'
    );
  },

  async approveReviewer(reviewerId) {
    if (!USE_MOCK_API) {
      const response = await api.put(
        `/admin/reviewer-requests/${encodeURIComponent(reviewerId)}/approve`
      );
      return response.data;
    }

    return updateReviewerStatus(reviewerId, 'APPROVED');
  },

  async rejectReviewer(reviewerId) {
    if (!USE_MOCK_API) {
      const response = await api.put(
        `/admin/reviewer-requests/${encodeURIComponent(reviewerId)}/reject`
      );
      return response.data;
    }

    return updateReviewerStatus(reviewerId, 'REJECTED');
  },
};

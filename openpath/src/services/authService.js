import api, { USE_MOCK_API } from './api';
import { INITIAL_USERS, ROLES } from './mockData';
import { isValidGmailAddress, isValidRegistrationPassword } from './validation';

const USERS_STORAGE_KEY = 'openpath_users_db';
const TOKEN_STORAGE_KEY = 'openpath_token';
const CURRENT_USER_KEY = 'openpath_user';
const LEGACY_DEMO_IDS = new Set(['usr-learner-1', 'usr-contrib-1', 'usr-review-1']);

const createMockReviewerRequest = () => ({
  id: 'usr-mock-reviewer-request',
  name: 'OpenPath Demo Reviewer',
  email: 'demo.reviewer@gmail.com',
  role: ROLES.REVIEWER,
  approvalStatus: 'PENDING',
  createdAt: '2026-12-01T00:00:00.000Z',
});

const ensureMockAccounts = (users) => {
  if (!USE_MOCK_API) return users;
  const ensuredUsers = users.filter((user) => user.id !== 'usr-mock-admin');
  if (ensuredUsers.some((user) => user.role === ROLES.REVIEWER)) return ensuredUsers;
  return [...ensuredUsers, createMockReviewerRequest()];
};

const getStoredUsers = () => {
  const raw = localStorage.getItem(USERS_STORAGE_KEY);
  if (!raw) {
    const users = ensureMockAccounts(INITIAL_USERS);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    return users;
  }

  let users;
  try {
    users = JSON.parse(raw);
  } catch {
    throw new Error('Saved account data is invalid. Please clear the local OpenPath account data and try again.');
  }
  if (!Array.isArray(users)) {
    throw new Error('Saved account data is invalid. Please clear the local OpenPath account data and try again.');
  }

  const actualUsers = ensureMockAccounts(users.filter((user) => !LEGACY_DEMO_IDS.has(user.id)));
  if (actualUsers.length !== users.length || actualUsers.some((user) => !users.includes(user))) {
    saveStoredUsers(actualUsers);
  }
  return actualUsers;
};

const saveStoredUsers = (users) => {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

export const getRoleHomeRoute = (role) => {
  switch (role) {
    case ROLES.LEARNER:
      return '/learner/dashboard';
    case ROLES.CONTRIBUTOR:
      return '/contributor/dashboard';
    case ROLES.REVIEWER:
      return '/reviewer/dashboard';
    case ROLES.ADMIN:
      return '/admin/dashboard';
    default:
      return '/';
  }
};

const ensureAuthenticatedUser = (user) => {
  if (
    !user?.id ||
    ![ROLES.LEARNER, ROLES.CONTRIBUTOR, ROLES.REVIEWER, ROLES.ADMIN].includes(user.role)
  ) {
    throw new Error('The account response did not contain a valid user role.');
  }
  return user;
};

export const authService = {
  async login({ email, password, rememberMe = true }) {
    if (!isValidGmailAddress(email)) {
      throw new Error('Please enter a valid Gmail address.');
    }
    const normalizedEmail = email.trim().toLowerCase();

    if (!USE_MOCK_API) {
      let response;
      try {
        response = await api.post('/auth/login', { email: normalizedEmail, password });
      } catch (loginError) {
        const backendMessage = String(loginError.response?.data?.message || '').toLowerCase();
        const approvalStatus = String(
          loginError.response?.data?.approvalStatus || loginError.response?.data?.status || ''
        ).toUpperCase();
        if (approvalStatus === 'PENDING' || backendMessage.includes('awaiting administrator approval')) {
          throw new Error('Your account is awaiting administrator approval.');
        }
        if (approvalStatus === 'REJECTED' || backendMessage.includes('registration was not approved')) {
          throw new Error('Your reviewer registration was not approved. Please contact the administrator.');
        }
        throw loginError;
      }

      const { token } = response.data;
      const authenticatedUser = ensureAuthenticatedUser({
        ...response.data.user,
        approvalStatus: response.data.user?.approvalStatus || response.data.approvalStatus,
      });
      if (authenticatedUser.role === ROLES.REVIEWER) {
        const status = String(authenticatedUser.approvalStatus || 'PENDING').toUpperCase();
        if (status === 'PENDING') {
          throw new Error('Your account is awaiting administrator approval.');
        }
        if (status === 'REJECTED') {
          throw new Error('Your reviewer registration was not approved. Please contact the administrator.');
        }
      }
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(authenticatedUser));
      return authenticatedUser;
    }

    await new Promise((resolve) => setTimeout(resolve, 260));
    const users = getStoredUsers();
    const matched = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );

    if (!matched) {
      throw new Error('Invalid email address or password. Please verify your credentials.');
    }
    if (matched.role === ROLES.REVIEWER) {
      const approvalStatus = String(matched.approvalStatus || 'PENDING').toUpperCase();
      if (approvalStatus === 'PENDING') {
        throw new Error('Your account is awaiting administrator approval.');
      }
      if (approvalStatus === 'REJECTED') {
        throw new Error('Your reviewer registration was not approved. Please contact the administrator.');
      }
    }

    const safeUser = {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      role: matched.role,
      rememberMe,
    };
    ensureAuthenticatedUser(safeUser);

    localStorage.setItem(TOKEN_STORAGE_KEY, `mock-jwt-${matched.id}`);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
    return safeUser;
  },

  async register({ name, email, password, role }) {
    if (!isValidGmailAddress(email)) {
      throw new Error('Please enter a valid Gmail address.');
    }
    if (!isValidRegistrationPassword(password)) {
      throw new Error(
        'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.'
      );
    }
    if (![ROLES.LEARNER, ROLES.CONTRIBUTOR, ROLES.REVIEWER].includes(role)) {
      throw new Error('Please select a valid account role.');
    }
    const normalizedEmail = email.trim().toLowerCase();

    if (!USE_MOCK_API) {
      const response = await api.post('/auth/register', {
        name: name.trim(),
        email: normalizedEmail,
        password,
        role,
      });
      const responseUser = response.data?.user || response.data;
      const approvalStatus = response.data?.approvalStatus || responseUser?.approvalStatus;
      if (role === ROLES.REVIEWER && String(approvalStatus || 'PENDING').toUpperCase() !== 'APPROVED') {
        return {
          ...responseUser,
          role,
          approvalStatus: String(approvalStatus || 'PENDING').toUpperCase(),
          approvalRequired: true,
        };
      }
      const { token } = response.data;
      const user = responseUser;
      const authenticatedUser = ensureAuthenticatedUser(user);
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(authenticatedUser));
      return authenticatedUser;
    }

    await new Promise((resolve) => setTimeout(resolve, 300));
    const users = getStoredUsers();
    const exists = users.some(
      (u) => u.email.toLowerCase() === normalizedEmail
    );

    if (exists) {
      throw new Error('An account with this email address already exists.');
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
      createdAt: new Date().toISOString(),
      ...(role === ROLES.REVIEWER ? { approvalStatus: 'PENDING' } : {}),
    };

    saveStoredUsers([...users, newUser]);

    if (role === ROLES.REVIEWER) {
      return {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        approvalRequired: true,
      };
    }

    const safeUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    };
    ensureAuthenticatedUser(safeUser);

    localStorage.setItem(TOKEN_STORAGE_KEY, `mock-jwt-${newUser.id}`);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
    return safeUser;
  },

  async requestPasswordReset(email) {
    if (!USE_MOCK_API) {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
    return {
      message: `If an OpenPath account matches ${email}, recovery instructions have been sent.`,
    };
  },

  logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser() {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;

    let user;
    try {
      user = JSON.parse(raw);
    } catch {
      this.logout();
      return null;
    }

    if (LEGACY_DEMO_IDS.has(user?.id)) {
      this.logout();
      return null;
    }

    return user;
  },
};

import {
  Box,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import BookmarkBorderOutlinedIcon from '@mui/icons-material/BookmarkBorderOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import PostAddOutlinedIcon from '@mui/icons-material/PostAddOutlined';
import LibraryBooksOutlinedIcon from '@mui/icons-material/LibraryBooksOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../services/mockData';

export const DRAWER_WIDTH = 260;

const ROLE_MENUS = {
  [ROLES.LEARNER]: [
    { label: 'Dashboard', to: '/learner/dashboard', Icon: DashboardOutlinedIcon },
    { label: 'Explore Resources', to: '/learner/explore', Icon: ExploreOutlinedIcon },
    { label: 'Learning Paths', to: '/learner/paths', Icon: RouteOutlinedIcon },
    { label: 'My Bookmarks', to: '/learner/bookmarks', Icon: BookmarkBorderOutlinedIcon },
    { label: 'My Progress', to: '/learner/progress', Icon: InsightsOutlinedIcon },
  ],
  [ROLES.CONTRIBUTOR]: [
    { label: 'Dashboard', to: '/contributor/dashboard', Icon: DashboardOutlinedIcon },
    { label: 'Submit Resource', to: '/contributor/submit', Icon: PostAddOutlinedIcon },
    { label: 'My Submissions', to: '/contributor/submissions', Icon: LibraryBooksOutlinedIcon },
  ],
  [ROLES.REVIEWER]: [
    { label: 'Dashboard', to: '/reviewer/dashboard', Icon: DashboardOutlinedIcon },
    { label: 'Pending Reviews', to: '/reviewer/pending', Icon: PendingActionsOutlinedIcon },
    { label: 'Review History', to: '/reviewer/history', Icon: FactCheckOutlinedIcon },
  ],
  [ROLES.ADMIN]: [
    { label: 'Dashboard', to: '/admin/dashboard', Icon: DashboardOutlinedIcon },
  ],
};

const ROLE_LABELS = {
  [ROLES.LEARNER]: 'Learner Workspace',
  [ROLES.CONTRIBUTOR]: 'Contributor Studio',
  [ROLES.REVIEWER]: 'Reviewer Console',
  [ROLES.ADMIN]: 'Admin Console',
};

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const items = ROLE_MENUS[user?.role] || [];
  const roleLabel = ROLE_LABELS[user?.role] || 'Workspace';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#0F2744',
        color: '#F8FAFC',
      }}
    >
      <Box sx={{ px: 3, py: 2.5 }}>
        <Typography
          component={NavLink}
          to="/"
          sx={{
            display: 'block',
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontWeight: 800,
            fontSize: '1.25rem',
            letterSpacing: '-0.02em',
            color: '#FFFFFF',
            textDecoration: 'none',
          }}
        >
          OpenPath
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: '#94A3B8', display: 'block', mt: 0.5 }}
        >
          {roleLabel}
        </Typography>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />

      <Box component="nav" aria-label="Workspace navigation" sx={{ flex: 1, px: 1.5, py: 2 }}>
        <List disablePadding>
          {items.map(({ label, to, Icon }) => (
            <ListItemButton
              key={to}
              component={NavLink}
              to={to}
              onClick={onClose}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                py: 1.15,
                px: 1.5,
                color: '#CBD5E1',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.08)',
                  color: '#FFFFFF',
                },
                '&.active': {
                  bgcolor: '#0D9488',
                  color: '#FFFFFF',
                  '& .MuiListItemIcon-root': {
                    color: '#FFFFFF',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary={label}
                slotProps={{
                  primary: {
                    sx: { fontSize: '0.9375rem', fontWeight: 500 },
                    noWrap: true,
                  },
                }}
              />
            </ListItemButton>
          ))}
        </List>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />

      <Box sx={{ p: 2 }}>
        <Box sx={{ px: 1.5, py: 1, mb: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#FFFFFF' }} noWrap>
            {user?.name || 'User'}
          </Typography>
          <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }} noWrap>
            {user?.email || ''}
          </Typography>
        </Box>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 2,
            py: 1,
            px: 1.5,
            color: '#E2E8F0',
            '&:hover': {
              bgcolor: 'rgba(239, 68, 68, 0.18)',
              color: '#FFFFFF',
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
            <LogoutOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Sign Out"
            slotProps={{
              primary: { sx: { fontSize: '0.9rem', fontWeight: 500 } },
            }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box
      component="aside"
      sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
    >
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none' },
        }}
      >
        {drawerContent}
      </Drawer>

      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none' },
        }}
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}

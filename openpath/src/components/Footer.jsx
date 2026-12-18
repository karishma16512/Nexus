import { Box, Container, Divider, Link as MuiLink, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#0F2744',
        color: '#E2E8F0',
        mt: 'auto',
        py: { xs: 5, md: 6 },
        borderTop: '1px solid #1E3A5F',
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr 1fr' },
            gap: 4,
            mb: 4,
          }}
        >
          <Box>
            <Typography
              variant="h6"
              sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1.5 }}
            >
              OpenPath
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: '#CBD5E1', maxWidth: 340, lineHeight: 1.7 }}
            >
              An inclusive educational discovery and learning-path platform designed for
              multilingual learners, low-bandwidth environments, and assistive technologies.
            </Typography>
          </Box>

          <Box>
            <Typography
              variant="subtitle2"
              sx={{ color: '#FFFFFF', fontWeight: 600, mb: 1.5 }}
            >
              Platform
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <MuiLink
                component={RouterLink}
                to="/explore"
                underline="hover"
                sx={{ color: '#CBD5E1', fontSize: '0.875rem' }}
              >
                Explore Resources
              </MuiLink>
              <MuiLink
                component={RouterLink}
                to="/register"
                underline="hover"
                sx={{ color: '#CBD5E1', fontSize: '0.875rem' }}
              >
                Create Account
              </MuiLink>
              <MuiLink
                component={RouterLink}
                to="/login"
                underline="hover"
                sx={{ color: '#CBD5E1', fontSize: '0.875rem' }}
              >
                Sign In
              </MuiLink>
            </Box>
          </Box>

          <Box>
            <Typography
              variant="subtitle2"
              sx={{ color: '#FFFFFF', fontWeight: 600, mb: 1.5 }}
            >
              Accessibility
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="body2" sx={{ color: '#CBD5E1', fontSize: '0.875rem' }}>
                WCAG 2.2 AA Aligned
              </Typography>
              <Typography variant="body2" sx={{ color: '#CBD5E1', fontSize: '0.875rem' }}>
                Keyboard-First Navigation
              </Typography>
              <Typography variant="body2" sx={{ color: '#CBD5E1', fontSize: '0.875rem' }}>
                Low-Data Resource Filters
              </Typography>
            </Box>
          </Box>

          <Box>
            <Typography
              variant="subtitle2"
              sx={{ color: '#FFFFFF', fontWeight: 600, mb: 1.5 }}
            >
              Roles
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="body2" sx={{ color: '#CBD5E1', fontSize: '0.875rem' }}>
                Learners
              </Typography>
              <Typography variant="body2" sx={{ color: '#CBD5E1', fontSize: '0.875rem' }}>
                Content Contributors
              </Typography>
              <Typography variant="body2" sx={{ color: '#CBD5E1', fontSize: '0.875rem' }}>
                Accessibility Reviewers
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ borderColor: 'rgba(226, 232, 240, 0.16)', mb: 3 }} />

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Typography variant="caption" sx={{ color: '#94A3B8' }}>
            © {new Date().getFullYear()} OpenPath Education Initiative. Built for universal access.
          </Typography>
          <Typography variant="caption" sx={{ color: '#94A3B8' }}>
            Multilingual · Assistive Ready · Bandwidth Conscious
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}

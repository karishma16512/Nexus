import { Box, Button, Container, Paper, Typography } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import { getRoleHomeRoute } from '../../services/authService';

export default function UnauthorizedPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Navbar />
      <Container maxWidth="sm" sx={{ flex: 1, display: 'flex', alignItems: 'center', py: 8 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 4, sm: 5 },
            textAlign: 'center',
            width: '100%',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
          }}
        >
          <Box
            sx={{
              width: 52,
              height: 52,
              mx: 'auto',
              mb: 2,
              borderRadius: 2,
              bgcolor: '#FEF2F2',
              color: 'error.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LockOutlinedIcon />
          </Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 1.5 }}>
            Access Restricted
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Your current role does not have permission to view this workspace page.
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => navigate(user ? getRoleHomeRoute(user.role) : '/login')}
            >
              Return to My Dashboard
            </Button>
            <Button variant="outlined" color="secondary" onClick={() => navigate('/')}>
              Go to Home
            </Button>
          </Box>
        </Paper>
      </Container>
      <Footer />
    </Box>
  );
}

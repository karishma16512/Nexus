import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Paper,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../services/mockData';
import { getRoleHomeRoute } from '../../services/authService';
import {
  isValidGmailAddress,
  isValidRegistrationPassword,
  REGISTRATION_PASSWORD_HELP,
} from '../../services/validation';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: ROLES.LEARNER,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!isValidGmailAddress(form.email)) {
      next.email = 'Please enter a valid Gmail address.';
    }
    if (!isValidRegistrationPassword(form.password)) {
      next.password = REGISTRATION_PASSWORD_HELP;
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (![ROLES.LEARNER, ROLES.CONTRIBUTOR, ROLES.REVIEWER].includes(form.role)) {
      next.role = 'Please select an account role.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      if (user.approvalRequired) {
        navigate('/login', {
          replace: true,
          state: {
            registrationMessage:
              'Your Content Reviewer registration was received. Sign-in will be available after administrator approval.',
          },
        });
        return;
      }
      navigate(getRoleHomeRoute(user.role), { replace: true });
    } catch (err) {
      setSubmitError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Navbar />

      <Container
        component="main"
        maxWidth="md"
        sx={{ flex: 1, display: 'flex', alignItems: 'center', py: { xs: 5, md: 7 } }}
      >
        <Paper
          elevation={0}
          sx={{
            width: '100%',
            p: { xs: 3, sm: 5, md: 6 },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
          }}
        >
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 1 }}>
            Create your OpenPath account
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Choose a role to get started. Content Reviewer accounts require administrator approval before access.
          </Typography>

          {submitError && (
            <Alert severity="error" sx={{ mb: 3 }} role="alert">
              {submitError}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              fullWidth
              required
              id="register-name"
              label="Full Name"
              autoComplete="name"
              value={form.name}
              onChange={handleChange('name')}
              error={Boolean(errors.name)}
              helperText={errors.name}
              sx={{ mb: 2.25 }}
            />

            <TextField
              fullWidth
              required
              id="register-email"
              label="Email Address"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange('email')}
              error={Boolean(errors.email)}
              helperText={errors.email}
              sx={{ mb: 2.25 }}
            />

            <TextField
              fullWidth
              required
              id="register-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange('password')}
              error={Boolean(errors.password)}
              helperText={errors.password || REGISTRATION_PASSWORD_HELP}
              sx={{ mb: 2.25 }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              fullWidth
              required
              id="register-confirm-password"
              label="Confirm Password"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={handleChange('confirmPassword')}
              error={Boolean(errors.confirmPassword)}
              helperText={errors.confirmPassword}
              sx={{ mb: 2.5 }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                        onClick={() => setShowConfirm((prev) => !prev)}
                        edge="end"
                      >
                        {showConfirm ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <FormControl component="fieldset" error={Boolean(errors.role)} sx={{ mb: 3, width: '100%' }}>
              <FormLabel component="legend" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
                Select Your Role
              </FormLabel>
              <RadioGroup
                aria-label="Account role"
                name="role"
                value={form.role}
                onChange={handleChange('role')}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    md: 'repeat(3, minmax(0, 1fr))',
                  },
                  gap: 1.5,
                }}
              >
                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    borderColor: form.role === ROLES.LEARNER ? 'secondary.main' : 'divider',
                    bgcolor: form.role === ROLES.LEARNER ? '#F0FDFA' : 'background.paper',
                  }}
                >
                  <FormControlLabel
                    value={ROLES.LEARNER}
                    control={<Radio color="secondary" />}
                    label={
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          Learner
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block', overflowWrap: 'normal', wordBreak: 'normal' }}
                        >
                          Discover resources, bookmark resources and track learning progress.
                        </Typography>
                      </Box>
                    }
                    sx={{ m: 0, width: '100%' }}
                  />
                </Paper>

                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    borderColor: form.role === ROLES.CONTRIBUTOR ? 'secondary.main' : 'divider',
                    bgcolor: form.role === ROLES.CONTRIBUTOR ? '#F0FDFA' : 'background.paper',
                  }}
                >
                  <FormControlLabel
                    value={ROLES.CONTRIBUTOR}
                    control={<Radio color="secondary" />}
                    label={
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          Content Contributor
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block', overflowWrap: 'normal', wordBreak: 'normal' }}
                        >
                          Submit learning resources and manage submitted content.
                        </Typography>
                      </Box>
                    }
                    sx={{ m: 0, width: '100%' }}
                  />
                </Paper>

                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    borderColor: form.role === ROLES.REVIEWER ? 'secondary.main' : 'divider',
                    bgcolor: form.role === ROLES.REVIEWER ? '#F0FDFA' : 'background.paper',
                  }}
                >
                  <FormControlLabel
                    value={ROLES.REVIEWER}
                    control={<Radio color="secondary" />}
                    label={
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          Content Reviewer
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block', overflowWrap: 'normal', wordBreak: 'normal' }}
                        >
                          Review submitted resources, verify accessibility information and approve or reject resources.
                        </Typography>
                      </Box>
                    }
                    sx={{ m: 0, width: '100%', alignItems: 'flex-start' }}
                  />
                </Paper>
              </RadioGroup>
              {errors.role && <FormHelperText>{errors.role}</FormHelperText>}
            </FormControl>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="secondary"
              size="large"
              disabled={submitting}
              sx={{ py: 1.4, mb: 2.5 }}
            >
              {submitting ? 'Registering...' : 'Register'}
            </Button>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Already have an account?{' '}
            <MuiLink component={RouterLink} to="/login" sx={{ color: 'primary.main', fontWeight: 600 }}>
              Sign in here
            </MuiLink>
          </Typography>
        </Paper>
      </Container>

      <Footer />
    </Box>
  );
}

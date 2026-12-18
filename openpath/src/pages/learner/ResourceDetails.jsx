import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  Paper,
  Slider,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import LoadingIndicator from '../../components/LoadingIndicator';
import { useAuth } from '../../context/AuthContext';
import { resourceService } from '../../services/resourceService';
import { ROLES } from '../../services/mockData';

export default function ResourceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isLearner = user?.role === ROLES.LEARNER;

  const [resource, setResource] = useState(null);
  const [learnerState, setLearnerState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusNotice, setStatusNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      resourceService.getResourceById(id),
      isLearner ? resourceService.getLearnerState(user.id) : Promise.resolve(null),
    ])
      .then(([resData, state]) => {
        if (!active) return;
        setResource(resData);
        setLearnerState(state);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Resource could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isLearner, user?.id]);

  const handleToggleBookmark = async () => {
    if (!isLearner) {
      navigate('/login');
      return;
    }
    const updated = await resourceService.toggleBookmark(user.id, resource.id);
    setLearnerState(updated);
  };

  const handleStartLearning = async () => {
    if (!isLearner) {
      navigate('/login');
      return;
    }

    window.open(resource.url, '_blank', 'noopener,noreferrer');
    try {
      const updated = await resourceService.startResource(user.id, resource.id);
      setLearnerState(updated);
      setStatusNotice('Resource opened and added to your active learning progress.');
    } catch (actionError) {
      setError(actionError.message || 'Unable to update your learning progress.');
    }
  };

  const handleProgressChange = async (_, value) => {
    if (!isLearner) return;
    const updated = await resourceService.updateResourceProgress(user.id, resource.id, value);
    setLearnerState(updated);
  };

  const renderContent = () => {
    if (loading) return <LoadingIndicator message="Loading resource metadata..." />;
    if (error || !resource) {
      return (
        <Alert severity="error" sx={{ my: 3 }}>
          {error || 'Resource not found.'}
        </Alert>
      );
    }

    const isBookmarked = learnerState?.bookmarks?.includes(resource.id);
    const currentProgress = learnerState?.resourceProgressMap?.[resource.id] || 0;
    const hasStarted =
      learnerState?.inProgressResourceIds?.includes(resource.id) ||
      learnerState?.completedResourceIds?.includes(resource.id);

    return (
      <Box>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(isLearner ? '/learner/explore' : '/explore')}
          sx={{ mb: 3, color: 'text.secondary' }}
        >
          Back to Catalog
        </Button>

        {statusNotice && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setStatusNotice('')}>
            {statusNotice}
          </Alert>
        )}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1.6fr 1fr' },
            gap: 3,
            alignItems: 'start',
          }}
        >
          {/* Main Information */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, sm: 4 },
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
            }}
          >
            <Typography variant="body2" sx={{ color: 'secondary.dark', fontWeight: 600, mb: 1 }}>
              {resource.subject} · {resource.format} · {resource.language}
            </Typography>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 2 }}>
              {resource.title}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.75, mb: 3.5 }}>
              {resource.description}
            </Typography>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4 }}>
              <Button
                variant="contained"
                color="secondary"
                size="large"
                startIcon={<PlayArrowOutlinedIcon />}
                onClick={handleStartLearning}
              >
                {hasStarted ? 'Continue Learning' : 'Start Learning'}
              </Button>

              <Button
                variant="outlined"
                color="primary"
                size="large"
                endIcon={<OpenInNewIcon />}
                component="a"
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open External Resource
              </Button>

              <Button
                variant="outlined"
                color={isBookmarked ? 'secondary' : 'inherit'}
                startIcon={isBookmarked ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                onClick={handleToggleBookmark}
              >
                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </Button>
            </Box>

            {isLearner && hasStarted && (
              <Box
                sx={{
                  p: 3,
                  mb: 3,
                  bgcolor: '#F8FAFC',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Your Completion Progress
                  </Typography>
                  <Typography variant="subtitle2" className="tabular-nums" sx={{ color: 'secondary.dark' }}>
                    {currentProgress}%
                  </Typography>
                </Box>
                <Slider
                  value={currentProgress}
                  onChange={handleProgressChange}
                  step={25}
                  marks
                  min={0}
                  max={100}
                  aria-label="Resource completion percentage"
                  color="secondary"
                />
              </Box>
            )}

          </Paper>

          {/* Resource Metadata Panel */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
            }}
          >
            <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 2 }}>
              Resource Specifications
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
              {[
                { label: 'Learning Level', value: resource.level },
                { label: 'Language', value: resource.language },
                { label: 'Format', value: resource.format },
                { label: 'Estimated Duration', value: `${resource.durationMinutes} minutes` },
                {
                  label: 'Download Size',
                  value:
                    typeof resource.downloadSizeMb === 'number'
                      ? `${resource.downloadSizeMb} MB`
                      : 'Varies by stream or connection',
                },
                { label: 'Connectivity', value: resource.connectivity || 'Standard web connection' },
                { label: 'Contributed By', value: resource.contributorName },
              ].map((row, idx, arr) => (
                <Box key={row.label}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      {row.label}
                    </Typography>
                    <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 600, textAlign: 'right' }}>
                      {row.value}
                    </Typography>
                  </Box>
                  {idx < arr.length - 1 && <Divider sx={{ mt: 1.5 }} />}
                </Box>
              ))}
            </Box>
          </Paper>
        </Box>
      </Box>
    );
  };

  if (isLearner) {
    return (
      <DashboardLayout title="Resource Details" subtitle="Complete metadata, accessibility audit, and study controls">
        {renderContent()}
      </DashboardLayout>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Navbar />
      <Container component="main" maxWidth="lg" sx={{ flex: 1, py: { xs: 4, md: 5 } }}>
        {renderContent()}
      </Container>
      <Footer />
    </Box>
  );
}

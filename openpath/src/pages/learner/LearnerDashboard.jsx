import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  LinearProgress,
  Paper,
  Typography,
} from '@mui/material';
import BookmarkBorderOutlinedIcon from '@mui/icons-material/BookmarkBorderOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import EmptyState from '../../components/EmptyState';
import LoadingIndicator from '../../components/LoadingIndicator';
import ProgressCard from '../../components/ProgressCard';
import ResourceCard from '../../components/ResourceCard';
import { useAuth } from '../../context/AuthContext';
import { resourceService } from '../../services/resourceService';

const EMPTY_DESCRIPTION =
  "You haven't started any learning activities yet. Explore verified learning resources and discover content that matches your interests, language and accessibility needs.";

export default function LearnerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [paths, setPaths] = useState([]);
  const [learnerState, setLearnerState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      resourceService.getApprovedResources(),
      resourceService.getLearningPaths(),
      resourceService.getLearnerState(user.id),
    ])
      .then(([resourceList, pathList, state]) => {
        if (!active) return;
        setResources(resourceList);
        setPaths(pathList);
        setLearnerState(state);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Unable to load your learning data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user.id]);

  const updateLearnerState = async (update) => {
    try {
      const state = await update();
      setLearnerState(state);
      setError('');
    } catch (actionError) {
      setError(actionError.message || 'Unable to update your learning data.');
    }
  };

  const handleToggleBookmark = (resourceId) =>
    updateLearnerState(() => resourceService.toggleBookmark(user.id, resourceId));

  if (loading || !learnerState) {
    return (
      <DashboardLayout title="Learner Dashboard" subtitle="Loading your personalized overview">
        {error ? <Alert severity="error">{error}</Alert> : <LoadingIndicator />}
      </DashboardLayout>
    );
  }

  const bookmarks = learnerState.bookmarks || [];
  const enrolledPathIds = learnerState.enrolledPathIds || [];
  const completedResourceIds = learnerState.completedResourceIds || [];
  const inProgressResourceIds = learnerState.inProgressResourceIds || [];
  const recentResourceIds = learnerState.recentResourceIds || [];
  const progressMap = learnerState.resourceProgressMap || {};
  const hasActivity = Boolean(
    bookmarks.length ||
      enrolledPathIds.length ||
      completedResourceIds.length ||
      inProgressResourceIds.length ||
      recentResourceIds.length
  );

  const displayName = user?.name?.trim() || 'Learner';
  const recentlyAccessed = recentResourceIds
    .map((id) => resources.find((resource) => resource.id === id))
    .filter(Boolean)
    .slice(0, 4);
  const continueLearning = inProgressResourceIds
    .map((id) => resources.find((resource) => resource.id === id))
    .filter(Boolean);
  const recommended = resources
    .filter(
      (resource) =>
        !completedResourceIds.includes(resource.id) &&
        !inProgressResourceIds.includes(resource.id)
    )
    .slice(0, 3);

  const trackedResourceIds = Array.from(
    new Set([...completedResourceIds, ...inProgressResourceIds])
  );
  const overallProgress =
    trackedResourceIds.length > 0
      ? Math.round(
          trackedResourceIds.reduce(
            (total, resourceId) =>
              total +
              (completedResourceIds.includes(resourceId)
                ? 100
                : progressMap[resourceId] ?? 0),
            0
          ) / trackedResourceIds.length
        )
      : null;

  return (
    <DashboardLayout
      title={`Welcome back, ${displayName}!`}
      subtitle={
        hasActivity
          ? 'Your learning journey, active pathways, and accessible recommendations.'
          : 'Your learning journey starts here. Discover accessible resources and build your personalized learning path.'
      }
      actions={
        hasActivity ? (
          <Button
            variant="contained"
            color="secondary"
            onClick={() => navigate('/learner/explore')}
            sx={{ whiteSpace: 'nowrap' }}
          >
            Explore Resources
          </Button>
        ) : null
      }
    >
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {!hasActivity ? (
        <EmptyState
          icon={SchoolOutlinedIcon}
          title="Your learning journey starts here!"
          description={EMPTY_DESCRIPTION}
          actionLabel="Explore Resources"
          onAction={() => navigate('/learner/explore')}
        />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                lg: `repeat(${overallProgress === null ? 3 : 4}, minmax(0, 1fr))`,
              },
              gap: 3,
            }}
          >
            <ProgressCard
              title="Enrolled Learning Paths"
              value={enrolledPathIds.length}
              subtitle={`${paths.length} structured paths available`}
              icon={RouteOutlinedIcon}
              accentColor="#0F2744"
            />
            <ProgressCard
              title="Resources Bookmarked"
              value={bookmarks.length}
              subtitle="Saved learning resources"
              icon={BookmarkBorderOutlinedIcon}
              accentColor="#0D9488"
            />
            {overallProgress !== null && (
              <ProgressCard
                title="Learning Progress"
                value={`${overallProgress}%`}
                progress={overallProgress}
                subtitle="Average across resources you started"
                icon={CheckCircleOutlinedIcon}
                accentColor="#0D9488"
              />
            )}
            <ProgressCard
              title="Completed Resources"
              value={completedResourceIds.length}
              subtitle="Resources marked complete"
              icon={CheckCircleOutlinedIcon}
              accentColor="#15803D"
            />
          </Box>

          {continueLearning.length > 0 && (
            <Paper
              elevation={0}
              sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}
            >
              <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 2.5 }}>
                Continue Learning
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                {continueLearning.map((resource) => {
                  const percentage = progressMap[resource.id] ?? 0;
                  return (
                    <Card key={resource.id} elevation={0} sx={{ borderRadius: 2, bgcolor: '#F8FAFC' }}>
                      <CardContent sx={{ p: 2.25 }}>
                        <Typography variant="caption" sx={{ color: 'secondary.dark', fontWeight: 600 }}>
                          {resource.format} · {resource.language} · {resource.durationMinutes} min
                        </Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 0.5, mb: 1.5 }}>
                          {resource.title}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
                          <LinearProgress
                            variant="determinate"
                            value={percentage}
                            aria-label={`${resource.title} progress ${percentage}%`}
                            sx={{ flex: 1, height: 6, borderRadius: 3 }}
                          />
                          <Typography variant="caption" className="tabular-nums" sx={{ fontWeight: 600 }}>
                            {percentage}%
                          </Typography>
                        </Box>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<PlayArrowOutlinedIcon />}
                          onClick={() => navigate(`/learner/resources/${resource.id}`)}
                        >
                          Resume Learning
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </Box>
            </Paper>
          )}

          {recentlyAccessed.length > 0 && (
            <Paper
              elevation={0}
              sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}
            >
              <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 2 }}>
                Recently Accessed Resources
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {recentlyAccessed.map((resource) => (
                  <Box
                    key={resource.id}
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 2,
                    }}
                  >
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {resource.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {resource.language} · {resource.level} · {resource.format}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => navigate(`/learner/resources/${resource.id}`)}
                    >
                      Open Resource
                    </Button>
                  </Box>
                ))}
              </Box>
            </Paper>
          )}

          {recommended.length > 0 && (
            <Box>
              <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 0.5 }}>
                Recommended for You
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                Accessible resources to support your next step.
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                  gap: 3,
                }}
              >
                {recommended.map((resource) => (
                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    isBookmarked={bookmarks.includes(resource.id)}
                    onToggleBookmark={handleToggleBookmark}
                    onViewDetails={(id) => navigate(`/learner/resources/${id}`)}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Box>
      )}
    </DashboardLayout>
  );
}

import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Divider,
  LinearProgress,
  Paper,
  Typography,
} from '@mui/material';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import EmptyState from '../../components/EmptyState';
import ProgressCard from '../../components/ProgressCard';
import LoadingIndicator from '../../components/LoadingIndicator';
import { useAuth } from '../../context/AuthContext';
import { resourceService } from '../../services/resourceService';

export default function MyProgress() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [paths, setPaths] = useState([]);
  const [learnerState, setLearnerState] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      resourceService.getApprovedResources(),
      resourceService.getLearningPaths(),
      resourceService.getLearnerState(user.id),
    ])
      .then(([resList, pathList, state]) => {
        if (!active) return;
        setResources(resList);
        setPaths(pathList);
        setLearnerState(state);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.id]);

  const handleMarkCompleted = async (resourceId) => {
    const updated = await resourceService.updateResourceProgress(user.id, resourceId, 100);
    setLearnerState(updated);
  };

  if (loading || !learnerState) {
    return (
      <DashboardLayout title="My Progress" subtitle="Detailed study completion and analytics">
        <LoadingIndicator />
      </DashboardLayout>
    );
  }

  const completedList = learnerState.completedResourceIds
    .map((id) => resources.find((r) => r.id === id))
    .filter(Boolean);

  const inProgressList = learnerState.inProgressResourceIds
    .map((id) => resources.find((r) => r.id === id))
    .filter(Boolean);

  const enrolledPaths = paths.filter((p) => learnerState.enrolledPathIds.includes(p.id));
  const hasLearningProgress =
    completedList.length > 0 || inProgressList.length > 0 || enrolledPaths.length > 0;
  const hasTrackedResources = completedList.length > 0 || inProgressList.length > 0;

  const formatBreakdown = ['PDF', 'Video', 'Article', 'Website'].map((fmt) => {
    const ofFormat = resources.filter((r) => r.format === fmt);
    const done = ofFormat.filter((r) => learnerState.completedResourceIds.includes(r.id)).length;
    const active = ofFormat.filter((r) => learnerState.inProgressResourceIds.includes(r.id)).length;
    return { format: fmt, completed: done, inProgress: active };
  });

  return (
    <DashboardLayout
      title="My Progress"
      subtitle="Track completed resources, active study items, and learning path completion"
    >
      {!hasLearningProgress ? (
        <EmptyState
          icon={HourglassTopIcon}
          title="No learning progress yet"
          description="Start a resource or enroll in a learning path to see your progress here."
          actionLabel="Explore Resources"
          onAction={() => navigate('/learner/explore')}
        />
      ) : (
      <>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
          gap: 3,
          mb: 4,
        }}
      >
        <ProgressCard
          title="Completed Resources"
          value={completedList.length}
          subtitle="Marked 100% complete"
          icon={CheckCircleOutlinedIcon}
          accentColor="#15803D"
        />
        <ProgressCard
          title="In-Progress Resources"
          value={inProgressList.length}
          subtitle="Active modules awaiting completion"
          icon={HourglassTopIcon}
          accentColor="#0D9488"
        />
        <ProgressCard
          title="Enrolled Paths"
          value={enrolledPaths.length}
          subtitle="Guided sequences underway"
          icon={RouteOutlinedIcon}
          accentColor="#0F2744"
        />
      </Box>

      {/* Recharts Visualizations */}
      {hasTrackedResources && (
        <Box sx={{ mb: 4 }}>
          <Paper
            elevation={0}
            sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}
          >
            <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 0.5 }}>
              Progress by Resource Format
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Completed vs. in-progress resources across media formats
            </Typography>
            <Box sx={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formatBreakdown} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="format" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip />
                  <Bar dataKey="completed" name="Completed" fill="#0F2744" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="inProgress" name="In Progress" fill="#0D9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Box>
      )}

      {/* Path Completion & Resource Lists */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
          gap: 3,
          mb: 4,
        }}
      >
        <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 2 }}>
            In-Progress Resources
          </Typography>
          {inProgressList.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No resources currently in progress.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {inProgressList.map((res) => {
                const pct = learnerState.resourceProgressMap?.[res.id] ?? 0;
                return (
                  <Box
                    key={res.id}
                    sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                      {res.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
                      {res.format} · {res.language} · {pct}% completed
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={pct}
                      sx={{
                        height: 6,
                        borderRadius: 3,
                        mb: 1.5,
                        bgcolor: '#E2E8F0',
                        '& .MuiLinearProgress-bar': { bgcolor: 'secondary.main' },
                      }}
                    />
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate(`/learner/resources/${res.id}`)}
                      >
                        Open
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        color="secondary"
                        onClick={() => handleMarkCompleted(res.id)}
                      >
                        Mark Completed
                      </Button>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </Paper>

        <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 2 }}>
            Completed Resources
          </Typography>
          {completedList.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Complete your first resource to record it here.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              {completedList.map((res, idx) => (
                <Box key={res.id}>
                  <Box
                    sx={{
                      py: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 2,
                    }}
                  >
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {res.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {res.format} · {res.language} · {res.durationMinutes} min
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="text"
                      onClick={() => navigate(`/learner/resources/${res.id}`)}
                    >
                      Review
                    </Button>
                  </Box>
                  {idx < completedList.length - 1 && <Divider />}
                </Box>
              ))}
            </Box>
          )}
        </Paper>
      </Box>

      {/* Learning Path Completion */}
      <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
        <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 2 }}>
          Learning Path Completion
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {enrolledPaths.map((path) => {
            const total = path.resources.length;
            const done = path.resources.filter((r) =>
              learnerState.completedResourceIds.includes(r.id)
            ).length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            return (
              <Box key={path.id}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {path.title}
                  </Typography>
                  <Typography variant="caption" className="tabular-nums" sx={{ fontWeight: 700 }}>
                    {done}/{total} modules ({pct}%)
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={pct}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    bgcolor: '#E2E8F0',
                    '& .MuiLinearProgress-bar': { bgcolor: 'primary.main', borderRadius: 4 },
                  }}
                />
              </Box>
            );
          })}
        </Box>
      </Paper>
      </>
      )}
    </DashboardLayout>
  );
}

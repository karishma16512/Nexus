import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  LinearProgress,
  Paper,
  Typography,
} from '@mui/material';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingIndicator from '../../components/LoadingIndicator';
import { useAuth } from '../../context/AuthContext';
import { resourceService } from '../../services/resourceService';

export default function LearningPaths() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [paths, setPaths] = useState([]);
  const [learnerState, setLearnerState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pathToUnenroll, setPathToUnenroll] = useState(null);
  const [actionError, setActionError] = useState('');
  const [savingEnrollment, setSavingEnrollment] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      resourceService.getLearningPaths(),
      resourceService.getLearnerState(user.id),
    ])
      .then(([pathData, stateData]) => {
        if (!active) return;
        setPaths(pathData);
        setLearnerState(stateData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.id]);

  const handleEnroll = async (pathId) => {
    setActionError('');
    setSavingEnrollment(true);
    try {
      const updated = await resourceService.enrollInPath(user.id, pathId);
      setLearnerState(updated);
    } catch (error) {
      setActionError(error.message || 'Could not enroll in this learning path.');
    } finally {
      setSavingEnrollment(false);
    }
  };

  const handleConfirmUnenroll = async () => {
    if (!pathToUnenroll) return;
    setActionError('');
    setSavingEnrollment(true);
    try {
      const updated = await resourceService.unenrollFromPath(user.id, pathToUnenroll.id);
      setLearnerState(updated);
      setPathToUnenroll(null);
    } catch (error) {
      setActionError(error.message || 'Could not unenroll from this learning path.');
    } finally {
      setSavingEnrollment(false);
    }
  };

  const handleToggleResourceDone = async (resourceId, currentlyDone) => {
    const updated = await resourceService.updateResourceProgress(
      user.id,
      resourceId,
      currentlyDone ? 0 : 100
    );
    setLearnerState(updated);
  };

  if (loading || !learnerState) {
    return (
      <DashboardLayout title="Learning Paths" subtitle="Structured multi-resource pathways">
        <LoadingIndicator />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Learning Paths"
      subtitle="Enroll in ordered educational sequences and track step-by-step completion"
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {actionError && (
          <Alert severity="error" onClose={() => setActionError('')}>
            {actionError}
          </Alert>
        )}
        {paths.map((path) => {
          const isEnrolled = learnerState.enrolledPathIds.includes(path.id);
          const totalItems = path.resources.length;
          const completedItems = path.resources.filter((r) =>
            learnerState.completedResourceIds.includes(r.id)
          ).length;
          const completionPct =
            totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

          return (
            <Paper
              key={path.id}
              elevation={0}
              sx={{
                p: { xs: 3, sm: 4 },
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 3,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 2,
                  mb: 2,
                }}
              >
                <Box sx={{ maxWidth: 680 }}>
                  <Typography variant="caption" sx={{ color: 'secondary.dark', fontWeight: 600 }}>
                    {path.language} · {path.level} · {path.estimatedHours} hours total
                  </Typography>
                  <Typography variant="h5" component="h2" sx={{ fontWeight: 700, mt: 0.5, mb: 1 }}>
                    {path.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                    {path.description}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                  {isEnrolled ? (
                    <>
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.75,
                          px: 1.75,
                          py: 0.85,
                          borderRadius: '6px',
                          bgcolor: '#ECFDF5',
                          border: '1px solid #A7F3D0',
                          color: '#065F46',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                        }}
                      >
                        <CheckCircleOutlinedIcon fontSize="small" />
                        <span>Enrolled</span>
                      </Box>
                      <Button
                        variant="outlined"
                        color="primary"
                        disabled={savingEnrollment}
                        onClick={() => setPathToUnenroll(path)}
                      >
                        Unenroll
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="contained"
                      color="secondary"
                      disabled={savingEnrollment}
                      onClick={() => handleEnroll(path.id)}
                    >
                      Enroll in Path
                    </Button>
                  )}
                </Box>
              </Box>

              {isEnrolled && (
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                    <Typography variant="caption" color="text.secondary">
                      Path Completion ({completedItems} of {totalItems} modules completed)
                    </Typography>
                    <Typography variant="caption" className="tabular-nums" sx={{ fontWeight: 700 }}>
                      {completionPct}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={completionPct}
                    aria-label={`${path.title} completion ${completionPct}%`}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: '#E2E8F0',
                      '& .MuiLinearProgress-bar': { bgcolor: 'secondary.main', borderRadius: 4 },
                    }}
                  />
                </Box>
              )}

              <Divider sx={{ my: 2.5 }} />

              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
                Ordered Resources
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {path.resources.map((res, index) => {
                  const isDone = learnerState.completedResourceIds.includes(res.id);
                  return (
                    <Box
                      key={res.id}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: '#F8FAFC',
                        border: '1px solid',
                        borderColor: 'divider',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                        {isEnrolled && (
                          <Checkbox
                            checked={isDone}
                            onChange={() => handleToggleResourceDone(res.id, isDone)}
                            color="secondary"
                            slotProps={{
                              input: {
                                'aria-label': `Mark ${res.title} as ${isDone ? 'incomplete' : 'complete'}`,
                              },
                            }}
                          />
                        )}
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {String(index + 1).padStart(2, '0')}. {res.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" className="tabular-nums">
                            {res.format} · {res.language} · {res.durationMinutes} min ·{' '}
                            {typeof res.downloadSizeMb === 'number'
                              ? `${res.downloadSizeMb} MB`
                              : 'download size varies'}
                          </Typography>
                        </Box>
                      </Box>

                      <Button
                        size="small"
                        variant="outlined"
                        endIcon={<ArrowForwardIcon />}
                        onClick={() => navigate(`/learner/resources/${res.id}`)}
                      >
                        Open
                      </Button>
                    </Box>
                  );
                })}
              </Box>
            </Paper>
          );
        })}
      </Box>
      <Dialog
        open={Boolean(pathToUnenroll)}
        onClose={() => !savingEnrollment && setPathToUnenroll(null)}
        aria-labelledby="unenroll-dialog-title"
        aria-describedby="unenroll-dialog-description"
      >
        <DialogTitle id="unenroll-dialog-title">Unenroll from Learning Path?</DialogTitle>
        <DialogContent>
          <DialogContentText id="unenroll-dialog-description">
            Are you sure you want to unenroll from this learning path?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPathToUnenroll(null)} disabled={savingEnrollment}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmUnenroll}
            color="error"
            variant="contained"
            disabled={savingEnrollment}
          >
            {savingEnrollment ? 'Unenrolling...' : 'Confirm Unenroll'}
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardLayout>
  );
}

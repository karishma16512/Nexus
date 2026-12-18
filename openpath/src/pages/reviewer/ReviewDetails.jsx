import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  FormGroup,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingIndicator from '../../components/LoadingIndicator';
import { useAuth } from '../../context/AuthContext';
import { resourceService } from '../../services/resourceService';
import { REVIEW_STATUSES } from '../../services/mockData';

export default function ReviewDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const [checklist, setChecklist] = useState({
    urlAccessible: false,
    languageAndLevelAccurate: false,
    screenReaderVerified: false,
    captionsOrTranscriptVerified: false,
    keyboardAndAltTextVerified: false,
  });

  useEffect(() => {
    let active = true;
    resourceService
      .getResourceById(id)
      .then((data) => {
        if (!active) return;
        setResource(data);
        setFeedback(data.feedback || '');
        setChecklist({
          urlAccessible: true,
          languageAndLevelAccurate: true,
          screenReaderVerified: Boolean(data.accessibility?.screenReader),
          captionsOrTranscriptVerified: Boolean(
            data.accessibility?.captions || data.accessibility?.transcript
          ),
          keyboardAndAltTextVerified: Boolean(
            data.accessibility?.keyboardNav && data.accessibility?.altText
          ),
        });
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load submission.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleToggleCheck = (key) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDecision = async (decision) => {
    setFeedbackError('');
    setNotice('');

    if (
      (decision === REVIEW_STATUSES.REJECTED ||
        decision === REVIEW_STATUSES.NEEDS_CHANGES) &&
      feedback.trim().length < 10
    ) {
      setFeedbackError(
        'Please provide clear reviewer feedback (at least 10 characters) explaining why changes or rejection are required.'
      );
      return;
    }

    setSaving(true);
    try {
      const updated = await resourceService.submitReviewDecision(resource.id, {
        decision,
        feedback:
          feedback.trim() ||
          'Verified metadata, external link availability, and accessibility criteria.',
        reviewerName: user?.name,
        verifiedChecklist: checklist,
      });
      setResource(updated);
      setNotice(`Decision recorded: ${decision}. Redirecting to Pending Reviews...`);
      setTimeout(() => navigate('/reviewer/pending'), 900);
    } catch (err) {
      setError(err.message || 'Failed to submit decision.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Review Details" subtitle="Accessibility & quality audit">
        <LoadingIndicator />
      </DashboardLayout>
    );
  }

  if (error || !resource) {
    return (
      <DashboardLayout title="Review Details" subtitle="Error">
        <Alert severity="error">{error || 'Resource not found.'}</Alert>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Review Resource Submission"
      subtitle="Verify metadata accuracy, external link integrity, and accessibility standards"
    >
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/reviewer/pending')}
        sx={{ mb: 3, color: 'text.secondary' }}
      >
        Back to Review Queue
      </Button>

      {notice && (
        <Alert severity="success" sx={{ mb: 3 }} role="status">
          {notice}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        {/* Resource Information */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <StatusBadge status={resource.status} />
            <Typography variant="caption" color="text.secondary" className="tabular-nums">
              Submitted {resource.submittedAt} by {resource.contributorName}
            </Typography>
          </Box>

          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 2 }}>
            {resource.title}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7, mb: 3 }}>
            {resource.description}
          </Typography>

          <Button
            variant="outlined"
            color="primary"
            endIcon={<OpenInNewIcon />}
            component="a"
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ mb: 3 }}
          >
            Inspect External Resource URL
          </Button>

          <Divider sx={{ my: 2.5 }} />

          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            Declared Language & Technical Metadata
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2,
              mb: 3,
            }}
          >
            {[
              { label: 'Language', value: resource.language },
              { label: 'Learning Level', value: resource.level },
              { label: 'Format', value: resource.format },
              { label: 'Duration', value: `${resource.durationMinutes} minutes` },
              { label: 'Download Size', value: `${resource.downloadSizeMb} MB` },
              { label: 'Subject', value: resource.subject },
            ].map((item) => (
              <Box
                key={item.label}
                sx={{ p: 1.75, borderRadius: 2, bgcolor: '#F8FAFC', border: '1px solid', borderColor: 'divider' }}
              >
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {item.label}
                </Typography>
                <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 700 }}>
                  {item.value}
                </Typography>
              </Box>
            ))}
          </Box>

          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
            Contributor Accessibility Claims
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
            {[
              { key: 'screenReader', label: 'Screen reader compatibility' },
              { key: 'captions', label: 'Captions or subtitles availability' },
              { key: 'transcript', label: 'Transcript availability' },
              { key: 'keyboardNav', label: 'Keyboard navigation support' },
              { key: 'altText', label: 'Alternative text availability' },
            ].map((item) => (
              <Typography key={item.key} variant="body2" color="text.secondary">
                • {item.label}:{' '}
                <strong style={{ color: resource.accessibility?.[item.key] ? '#065F46' : '#64748B' }}>
                  {resource.accessibility?.[item.key] ? 'Claimed Supported' : 'Not Claimed'}
                </strong>
              </Typography>
            ))}
          </Box>
        </Paper>

        {/* Reviewer Audit Checklist & Decision */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
          }}
        >
          <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 1 }}>
            Accessibility & Quality Checklist
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Confirm each criterion after inspecting the external resource.
          </Typography>

          <FormGroup sx={{ mb: 3 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={checklist.urlAccessible}
                  onChange={() => handleToggleCheck('urlAccessible')}
                  color="secondary"
                />
              }
              label="External URL loads reliably without paywalls"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={checklist.languageAndLevelAccurate}
                  onChange={() => handleToggleCheck('languageAndLevelAccurate')}
                  color="secondary"
                />
              }
              label="Language and difficulty level match resource content"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={checklist.screenReaderVerified}
                  onChange={() => handleToggleCheck('screenReaderVerified')}
                  color="secondary"
                />
              }
              label="Semantic structure works with screen readers"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={checklist.captionsOrTranscriptVerified}
                  onChange={() => handleToggleCheck('captionsOrTranscriptVerified')}
                  color="secondary"
                />
              }
              label="Captions / transcripts verified (for audio or video)"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={checklist.keyboardAndAltTextVerified}
                  onChange={() => handleToggleCheck('keyboardAndAltTextVerified')}
                  color="secondary"
                />
              }
              label="Keyboard navigation and alternative text verified"
            />
          </FormGroup>

          <Divider sx={{ mb: 3 }} />

          <TextField
            fullWidth
            multiline
            rows={4}
            id="reviewer-feedback"
            label="Reviewer Feedback & Notes"
            placeholder="Provide constructive guidance for the contributor or verification summary..."
            value={feedback}
            onChange={(e) => {
              setFeedback(e.target.value);
              if (feedbackError) setFeedbackError('');
            }}
            error={Boolean(feedbackError)}
            helperText={feedbackError || 'Required when rejecting or requesting changes'}
            sx={{ mb: 3 }}
          />

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Button
              fullWidth
              variant="contained"
              color="secondary"
              size="large"
              startIcon={<CheckCircleOutlinedIcon />}
              disabled={saving}
              onClick={() => handleDecision(REVIEW_STATUSES.APPROVED)}
            >
              Approve & Publish to Catalog
            </Button>

            <Button
              fullWidth
              variant="outlined"
              color="primary"
              size="large"
              startIcon={<EditNoteIcon />}
              disabled={saving}
              onClick={() => handleDecision(REVIEW_STATUSES.NEEDS_CHANGES)}
            >
              Request Changes
            </Button>

            <Button
              fullWidth
              variant="outlined"
              color="error"
              size="large"
              startIcon={<HighlightOffIcon />}
              disabled={saving}
              onClick={() => handleDecision(REVIEW_STATUSES.REJECTED)}
            >
              Reject Submission
            </Button>
          </Box>
        </Paper>
      </Box>
    </DashboardLayout>
  );
}

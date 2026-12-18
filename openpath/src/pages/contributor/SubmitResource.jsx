import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingIndicator from '../../components/LoadingIndicator';
import { useAuth } from '../../context/AuthContext';
import { resourceService } from '../../services/resourceService';

const EMPTY_FORM = {
  id: null,
  title: '',
  description: '',
  url: '',
  subject: 'Computer Science',
  language: 'English',
  level: 'Beginner',
  format: 'PDF',
  durationMinutes: '',
  downloadSizeMb: '',
  accessibility: {
    screenReader: false,
    captions: false,
    transcript: false,
    keyboardNav: false,
    altText: false,
  },
};

export default function SubmitResource() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('editId');

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(Boolean(editId));
  const [submitting, setSubmitting] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState(null);

  useEffect(() => {
    if (!editId) return;
    let active = true;
    resourceService
      .getResourceById(editId)
      .then((res) => {
        if (!active) return;
        setForm({
          id: res.id,
          title: res.title || '',
          description: res.description || '',
          url: res.url || '',
          subject: res.subject || 'Computer Science',
          language: res.language || 'English',
          level: res.level || 'Beginner',
          format: res.format || 'PDF',
          durationMinutes: String(res.durationMinutes || ''),
          downloadSizeMb: String(res.downloadSizeMb ?? ''),
          accessibility: {
            screenReader: Boolean(res.accessibility?.screenReader),
            captions: Boolean(res.accessibility?.captions),
            transcript: Boolean(res.accessibility?.transcript),
            keyboardNav: Boolean(res.accessibility?.keyboardNav),
            altText: Boolean(res.accessibility?.altText),
          },
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [editId]);

  const handleField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleAccessToggle = (key) => {
    setForm((prev) => ({
      ...prev,
      accessibility: {
        ...prev.accessibility,
        [key]: !prev.accessibility[key],
      },
    }));
  };

  const validate = (isDraft = false) => {
    const next = {};
    if (!form.title.trim() || form.title.trim().length < 5) {
      next.title = 'Resource title must be at least 5 characters.';
    }
    if (!isDraft) {
      if (!form.description.trim() || form.description.trim().length < 20) {
        next.description = 'Provide a clear description of at least 20 characters.';
      }
      if (!form.url.trim()) {
        next.url = 'External resource URL is required.';
      } else {
        try {
          const parsed = new URL(form.url.trim());
          if (!['http:', 'https:'].includes(parsed.protocol)) {
            next.url = 'URL must begin with http:// or https://';
          }
        } catch {
          next.url = 'Enter a valid URL (e.g., https://example.org/guide.pdf).';
        }
      }
      const dur = Number(form.durationMinutes);
      if (!form.durationMinutes || Number.isNaN(dur) || dur <= 0) {
        next.durationMinutes = 'Enter a valid estimated duration in minutes (> 0).';
      }
      const size = Number(form.downloadSizeMb);
      if (form.downloadSizeMb === '' || Number.isNaN(size) || size < 0) {
        next.downloadSizeMb = 'Enter a valid download size in MB (0 or greater).';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (asDraft) => {
    setFeedbackBanner(null);
    if (!validate(asDraft)) return;

    setSubmitting(true);
    try {
      const sizeNum = Number(form.downloadSizeMb || 0);
      const connectivity =
        sizeNum <= 5
          ? 'Offline-ready (Low bandwidth)'
          : sizeNum <= 25
          ? 'Standard connection'
          : 'Broadband recommended';

      await resourceService.submitResource(
        {
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
          url: form.url.trim(),
          durationMinutes: Number(form.durationMinutes || 15),
          downloadSizeMb: sizeNum,
          connectivity,
        },
        user,
        asDraft
      );

      setFeedbackBanner({
        severity: 'success',
        message: asDraft
          ? 'Resource saved to your drafts. You can complete and submit it anytime.'
          : 'Resource submitted for Content Reviewer verification.',
      });

      if (!asDraft) {
        setTimeout(() => navigate('/contributor/submissions'), 900);
      }
    } catch (err) {
      setFeedbackBanner({
        severity: 'error',
        message: err.message || 'Unable to save resource.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Submit Resource" subtitle="Loading resource form">
        <LoadingIndicator />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={editId ? 'Edit Resource Submission' : 'Submit Learning Resource'}
      subtitle="Provide accurate language, bandwidth, and accessibility metadata for peer review"
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
          maxWidth: 880,
        }}
      >
        {feedbackBanner && (
          <Alert severity={feedbackBanner.severity} sx={{ mb: 3 }} role="status">
            {feedbackBanner.message}
          </Alert>
        )}

        <Box
          component="form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            handleSave(false);
          }}
        >
          <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 2 }}>
            Resource Information
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mb: 4 }}>
            <TextField
              fullWidth
              required
              id="resource-title"
              label="Resource Title"
              placeholder="e.g., Screen-Reader Friendly Guide to Linear Algebra"
              value={form.title}
              onChange={handleField('title')}
              error={Boolean(errors.title)}
              helperText={errors.title}
            />

            <TextField
              fullWidth
              required
              multiline
              rows={4}
              id="resource-description"
              label="Description"
              placeholder="Summarize learning outcomes, target audience, and any prerequisites..."
              value={form.description}
              onChange={handleField('description')}
              error={Boolean(errors.description)}
              helperText={errors.description}
            />

            <TextField
              fullWidth
              required
              id="resource-url"
              label="External Resource URL"
              type="url"
              placeholder="https://example.org/open-resource"
              value={form.url}
              onChange={handleField('url')}
              error={Boolean(errors.url)}
              helperText={errors.url}
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 2.5,
              }}
            >
              <FormControl fullWidth>
                <InputLabel id="submit-language-label">Language</InputLabel>
                <Select
                  labelId="submit-language-label"
                  id="submit-language"
                  label="Language"
                  value={form.language}
                  onChange={handleField('language')}
                >
                  <MenuItem value="English">English</MenuItem>
                  <MenuItem value="Spanish">Spanish</MenuItem>
                  <MenuItem value="French">French</MenuItem>
                  <MenuItem value="Hindi">Hindi</MenuItem>
                  <MenuItem value="Swahili">Swahili</MenuItem>
                  <MenuItem value="Arabic">Arabic</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel id="submit-level-label">Learning Level</InputLabel>
                <Select
                  labelId="submit-level-label"
                  id="submit-level"
                  label="Learning Level"
                  value={form.level}
                  onChange={handleField('level')}
                >
                  <MenuItem value="Beginner">Beginner</MenuItem>
                  <MenuItem value="Intermediate">Intermediate</MenuItem>
                  <MenuItem value="Advanced">Advanced</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel id="submit-format-label">Resource Format</InputLabel>
                <Select
                  labelId="submit-format-label"
                  id="submit-format"
                  label="Resource Format"
                  value={form.format}
                  onChange={handleField('format')}
                >
                  <MenuItem value="PDF">PDF</MenuItem>
                  <MenuItem value="Video">Video</MenuItem>
                  <MenuItem value="Article">Article</MenuItem>
                  <MenuItem value="Website">Website</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                id="resource-subject"
                label="Subject / Topic Area"
                value={form.subject}
                onChange={handleField('subject')}
              />

              <TextField
                fullWidth
                required
                id="resource-duration"
                label="Estimated Duration (minutes)"
                type="number"
                inputProps={{ min: 1 }}
                value={form.durationMinutes}
                onChange={handleField('durationMinutes')}
                error={Boolean(errors.durationMinutes)}
                helperText={errors.durationMinutes}
              />

              <TextField
                fullWidth
                required
                id="resource-size"
                label="Download Size (MB)"
                type="number"
                inputProps={{ min: 0, step: 0.1 }}
                value={form.downloadSizeMb}
                onChange={handleField('downloadSizeMb')}
                error={Boolean(errors.downloadSizeMb)}
                helperText={errors.downloadSizeMb || 'Enter 0 if streaming or lightweight web page'}
              />
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <FormControl component="fieldset" variant="standard" sx={{ mb: 4, width: '100%' }}>
            <FormLabel
              component="legend"
              sx={{ fontWeight: 700, fontSize: '1.0625rem', color: 'text.primary', mb: 1 }}
            >
              Accessibility Metadata
            </FormLabel>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Select every accessibility feature verified in this resource. Reviewers will test these claims.
            </Typography>
            <FormGroup
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 1,
              }}
            >
              {[
                { key: 'screenReader', label: 'Screen reader compatibility' },
                { key: 'captions', label: 'Captions or subtitles availability' },
                { key: 'transcript', label: 'Transcript availability' },
                { key: 'keyboardNav', label: 'Keyboard navigation support' },
                { key: 'altText', label: 'Alternative text availability' },
              ].map((item) => (
                <FormControlLabel
                  key={item.key}
                  control={
                    <Checkbox
                      checked={form.accessibility[item.key]}
                      onChange={() => handleAccessToggle(item.key)}
                      color="secondary"
                    />
                  }
                  label={item.label}
                />
              ))}
            </FormGroup>
          </FormControl>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              color="secondary"
              size="large"
              startIcon={<SendOutlinedIcon />}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit for Review'}
            </Button>

            <Button
              type="button"
              variant="outlined"
              color="primary"
              size="large"
              startIcon={<SaveOutlinedIcon />}
              disabled={submitting}
              onClick={() => handleSave(true)}
            >
              Save Draft
            </Button>
          </Box>
        </Box>
      </Paper>
    </DashboardLayout>
  );
}

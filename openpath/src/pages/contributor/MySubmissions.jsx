import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import PostAddOutlinedIcon from '@mui/icons-material/PostAddOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingIndicator from '../../components/LoadingIndicator';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { resourceService } from '../../services/resourceService';
import { REVIEW_STATUSES } from '../../services/mockData';

export default function MySubmissions() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [submissions, setSubmissions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    resourceService
      .getContributorSubmissions(user?.id)
      .then((list) => {
        if (active) setSubmissions(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const filterTabs = ['All', 'Pending', 'Approved', 'Needs Changes', 'Rejected', 'Draft'];
  const filtered =
    statusFilter === 'All'
      ? submissions
      : submissions.filter((s) => s.status === statusFilter);

  return (
    <DashboardLayout
      title="My Submissions"
      subtitle="Monitor review status, reviewer comments, and saved drafts"
      actions={
        <Button
          variant="contained"
          color="secondary"
          startIcon={<PostAddOutlinedIcon />}
          onClick={() => navigate('/contributor/submit')}
          sx={{ whiteSpace: 'nowrap' }}
        >
          Submit New
        </Button>
      }
    >
      {/* Status filter bar */}
      <Box
        role="tablist"
        aria-label="Filter submissions by status"
        sx={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          gap: 0.75,
          p: 0.75,
          bgcolor: '#E2E8F0',
          borderRadius: 2,
          mb: 3,
        }}
      >
        {filterTabs.map((tab) => {
          const active = statusFilter === tab;
          return (
            <Button
              key={tab}
              role="tab"
              aria-selected={active}
              size="small"
              onClick={() => setStatusFilter(tab)}
              sx={{
                px: 2,
                py: 0.75,
                borderRadius: 1.5,
                bgcolor: active ? '#FFFFFF' : 'transparent',
                color: active ? 'primary.main' : 'text.secondary',
                fontWeight: active ? 700 : 500,
                whiteSpace: 'nowrap',
              }}
            >
              {tab}
            </Button>
          );
        })}
      </Box>

      {loading ? (
        <LoadingIndicator message="Loading your submissions..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No submissions in this category"
          description="Submit a new accessible learning resource or switch status filters."
          actionLabel="Submit Resource"
          onAction={() => navigate('/contributor/submit')}
        />
      ) : (
        <Paper
          elevation={0}
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          <TableContainer>
            <Table aria-label="Submitted resources table">
              <TableHead>
                <TableRow>
                  <TableCell>Resource Title</TableCell>
                  <TableCell>Submission Date</TableCell>
                  <TableCell>Review Status</TableCell>
                  <TableCell>Reviewer Feedback</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((item) => {
                  const editable =
                    item.status === REVIEW_STATUSES.DRAFT ||
                    item.status === REVIEW_STATUSES.NEEDS_CHANGES;
                  return (
                    <TableRow key={item.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {item.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.format} · {item.language} · {item.level}
                        </Typography>
                      </TableCell>
                      <TableCell className="tabular-nums">{item.submittedAt}</TableCell>
                      <TableCell>
                        <StatusBadge status={item.status} />
                      </TableCell>
                      <TableCell sx={{ maxWidth: 300 }}>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {item.feedback || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Button
                          size="small"
                          startIcon={<VisibilityOutlinedIcon />}
                          onClick={() => setSelected(item)}
                          sx={{ mr: editable ? 1 : 0 }}
                        >
                          View
                        </Button>
                        {editable && (
                          <Button
                            size="small"
                            variant="outlined"
                            color="secondary"
                            startIcon={<EditOutlinedIcon />}
                            onClick={() => navigate(`/contributor/submit?editId=${item.id}`)}
                          >
                            Edit
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Submission Details Dialog */}
      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        maxWidth="sm"
        fullWidth
      >
        {selected && (
          <>
            <DialogTitle sx={{ fontWeight: 700 }}>{selected.title}</DialogTitle>
            <DialogContent dividers>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <StatusBadge status={selected.status} />
                <Typography variant="caption" color="text.secondary" className="tabular-nums">
                  Submitted on {selected.submittedAt}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.65 }}>
                {selected.description}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                {selected.language} · {selected.level} · {selected.format} · {selected.durationMinutes} min · {selected.downloadSizeMb} MB
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
                Reviewer Feedback
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {selected.feedback || 'No reviewer comments recorded yet.'}
              </Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              {selected.url && (
                <Button
                  component="a"
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  endIcon={<OpenInNewIcon />}
                >
                  Open URL
                </Button>
              )}
              <Button variant="contained" onClick={() => setSelected(null)}>
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </DashboardLayout>
  );
}

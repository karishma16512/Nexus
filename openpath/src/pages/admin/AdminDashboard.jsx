import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import PeopleOutlineOutlinedIcon from '@mui/icons-material/PeopleOutlineOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingIndicator from '../../components/LoadingIndicator';
import ProgressCard from '../../components/ProgressCard';
import { adminService } from '../../services/adminService';
import { USE_MOCK_API } from '../../services/api';

const EMPTY_SUMMARY = {
  totalLearners: 0,
  totalContributors: 0,
  totalReviewers: 0,
  pendingReviewerApprovals: 0,
};

const formatRegistrationDate = (value) => {
  if (!value) return 'Not recorded';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not recorded' : date.toLocaleDateString();
};

export default function AdminDashboard() {
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadDashboard = useCallback(async () => {
    setError('');
    try {
      const [dashboardSummary, reviewerRequests] = await Promise.all([
        adminService.getDashboardSummary(),
        adminService.getReviewerRequests(),
      ]);
      setSummary({ ...EMPTY_SUMMARY, ...dashboardSummary });
      setRequests(reviewerRequests);
    } catch (loadError) {
      setError(loadError.message || 'Unable to load administrator data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDecision = async (request, decision) => {
    setProcessingId(request.id);
    setError('');
    setNotice('');
    try {
      if (decision === 'approve') {
        await adminService.approveReviewer(request.id);
        setNotice(`${request.name}'s reviewer account was approved.`);
      } else {
        await adminService.rejectReviewer(request.id);
        setNotice(`${request.name}'s reviewer registration was rejected.`);
      }
      await loadDashboard();
    } catch (actionError) {
      setError(actionError.message || `Unable to ${decision} this reviewer request.`);
    } finally {
      setProcessingId('');
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Admin Dashboard" subtitle="Account overview and reviewer approvals">
        <LoadingIndicator />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Account overview and reviewer approval management"
    >
      {USE_MOCK_API && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Mock Admin Mode: account and approval changes are stored in this browser only. This
          demonstration does not provide production security; the backend must enforce admin
          authorization.
        </Alert>
      )}
      {notice && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setNotice('')}>
          {notice}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} role="alert">
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' },
          gap: 3,
          mb: 4,
        }}
      >
        <ProgressCard
          title="Total Learners"
          value={summary.totalLearners}
          icon={SchoolOutlinedIcon}
          accentColor="#0F2744"
        />
        <ProgressCard
          title="Content Contributors"
          value={summary.totalContributors}
          icon={PeopleOutlineOutlinedIcon}
          accentColor="#15803D"
        />
        <ProgressCard
          title="Content Reviewers"
          value={summary.totalReviewers}
          icon={RateReviewOutlinedIcon}
          accentColor="#0369A1"
        />
        <ProgressCard
          title="Pending Reviewer Approvals"
          value={summary.pendingReviewerApprovals}
          icon={PendingActionsOutlinedIcon}
          accentColor="#B45309"
        />
      </Box>

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3 },
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
            Pending Reviewer Requests
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Review account requests before granting access to the Reviewer Dashboard.
          </Typography>
        </Box>

        <TableContainer>
          <Table size="small" aria-label="Pending reviewer requests">
            <TableHead>
              <TableRow>
                <TableCell>Reviewer Name</TableCell>
                <TableCell>Email Address</TableCell>
                <TableCell>Registration Date</TableCell>
                <TableCell>Account Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{request.name}</TableCell>
                  <TableCell>{request.email}</TableCell>
                  <TableCell>{formatRegistrationDate(request.createdAt)}</TableCell>
                  <TableCell>{request.approvalStatus || 'PENDING'}</TableCell>
                  <TableCell align="right">
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: 1,
                        flexWrap: 'wrap',
                      }}
                    >
                      <Button
                        size="small"
                        variant="contained"
                        color="secondary"
                        disabled={Boolean(processingId)}
                        onClick={() => handleDecision(request, 'approve')}
                      >
                        {processingId === request.id ? 'Saving…' : 'Approve'}
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        disabled={Boolean(processingId)}
                        onClick={() => handleDecision(request, 'reject')}
                      >
                        Reject
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
              {requests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No pending reviewer requests.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </DashboardLayout>
  );
}

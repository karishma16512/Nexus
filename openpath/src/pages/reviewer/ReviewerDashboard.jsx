import { useEffect, useState } from 'react';
import {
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
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import ProgressCard from '../../components/ProgressCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingIndicator from '../../components/LoadingIndicator';
import { useAuth } from '../../context/AuthContext';
import { resourceService } from '../../services/resourceService';
import { REVIEW_STATUSES } from '../../services/mockData';

export default function ReviewerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [submissions, setSubmissions] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      resourceService.getAllSubmissionsForReview(),
      resourceService.getReviewerActivity(),
    ])
      .then(([subs, chartData]) => {
        if (!active) return;
        setSubmissions(subs);
        setActivity(chartData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Reviewer Dashboard" subtitle="Accessibility & quality review console">
        <LoadingIndicator />
      </DashboardLayout>
    );
  }

  const reviewedList = submissions.filter((s) => s.status !== REVIEW_STATUSES.PENDING);
  const pendingList = submissions.filter((s) => s.status === REVIEW_STATUSES.PENDING);
  const approvedCount = submissions.filter((s) => s.status === REVIEW_STATUSES.APPROVED).length;
  const rejectedCount = submissions.filter((s) => s.status === REVIEW_STATUSES.REJECTED).length;

  return (
    <DashboardLayout
      title={`Reviewer Console · ${user?.name || 'Reviewer'}`}
      subtitle="Audit contributor submissions against WCAG 2.2 and multilingual quality standards"
      actions={
        <Button
          variant="contained"
          color="secondary"
          onClick={() => navigate('/reviewer/pending')}
          sx={{ whiteSpace: 'nowrap' }}
        >
          Open Pending Queue ({pendingList.length})
        </Button>
      }
    >
      {/* KPI Metrics */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: 3,
          mb: 4,
        }}
      >
        <ProgressCard
          title="Total Resources Reviewed"
          value={reviewedList.length}
          subtitle="Completed quality & access audits"
          icon={FactCheckOutlinedIcon}
          accentColor="#0F2744"
        />
        <ProgressCard
          title="Pending Reviews"
          value={pendingList.length}
          subtitle="Awaiting initial verification"
          icon={PendingActionsOutlinedIcon}
          accentColor="#0369A1"
        />
        <ProgressCard
          title="Approved Resources"
          value={approvedCount}
          subtitle="Published to learner discovery"
          icon={CheckCircleOutlinedIcon}
          accentColor="#15803D"
        />
        <ProgressCard
          title="Rejected Resources"
          value={rejectedCount}
          subtitle="Failed accessibility or clarity criteria"
          icon={HighlightOffIcon}
          accentColor="#B91C1C"
        />
      </Box>

      {/* Review Activity Chart */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
          mb: 4,
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
            Weekly Review Activity
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Resources reviewed, approved, and rejected over the past 6 weeks
          </Typography>
        </Box>
        <Box sx={{ width: '100%', height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={activity} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="reviewed" name="Total Reviewed" fill="#0F2744" radius={[4, 4, 0, 0]} />
              <Bar dataKey="approved" name="Approved" fill="#0D9488" radius={[4, 4, 0, 0]} />
              <Bar dataKey="rejected" name="Rejected" fill="#B91C1C" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {/* Priority Pending Queue */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
            Awaiting Accessibility Review
          </Typography>
          <Button
            size="small"
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate('/reviewer/pending')}
          >
            View Queue
          </Button>
        </Box>

        {pendingList.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
            All submitted resources have been reviewed.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small" aria-label="Pending review submissions">
              <TableHead>
                <TableRow>
                  <TableCell>Resource Title</TableCell>
                  <TableCell>Contributor</TableCell>
                  <TableCell>Submitted</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pendingList.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{item.title}</TableCell>
                    <TableCell>{item.contributorName}</TableCell>
                    <TableCell className="tabular-nums">{item.submittedAt}</TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate(`/reviewer/reviews/${item.id}`)}
                      >
                        Review
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </DashboardLayout>
  );
}

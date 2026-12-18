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
import LibraryBooksOutlinedIcon from '@mui/icons-material/LibraryBooksOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import PostAddOutlinedIcon from '@mui/icons-material/PostAddOutlined';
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

export default function ContributorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [submissions, setSubmissions] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      resourceService.getContributorSubmissions(user?.id),
      resourceService.getContributorActivity(user?.id),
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
  }, [user?.id]);

  if (loading) {
    return (
      <DashboardLayout title="Contributor Dashboard" subtitle="Submission overview and analytics">
        <LoadingIndicator />
      </DashboardLayout>
    );
  }

  const totalCount = submissions.length;
  const approvedCount = submissions.filter((s) => s.status === REVIEW_STATUSES.APPROVED).length;
  const pendingCount = submissions.filter((s) => s.status === REVIEW_STATUSES.PENDING).length;
  const rejectedCount = submissions.filter((s) => s.status === REVIEW_STATUSES.REJECTED).length;
  const hasActivity = activity.some((item) => item.submitted > 0 || item.approved > 0);

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name?.split(' ')[0] || 'Contributor'}`}
      subtitle="Share accessible educational materials and track peer-review outcomes"
      actions={
        <Button
          variant="contained"
          color="secondary"
          startIcon={<PostAddOutlinedIcon />}
          onClick={() => navigate('/contributor/submit')}
          sx={{ whiteSpace: 'nowrap' }}
        >
          Submit Resource
        </Button>
      }
    >
      {/* KPI Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: 3,
          mb: 4,
        }}
      >
        <ProgressCard
          title="Total Submitted Resources"
          value={totalCount}
          subtitle="Includes published, pending, and drafts"
          icon={LibraryBooksOutlinedIcon}
          accentColor="#0F2744"
        />
        <ProgressCard
          title="Approved Resources"
          value={approvedCount}
          subtitle="Live in the learner discovery catalog"
          icon={CheckCircleOutlinedIcon}
          accentColor="#15803D"
        />
        <ProgressCard
          title="Pending Reviews"
          value={pendingCount}
          subtitle="Awaiting accessibility verification"
          icon={HourglassEmptyIcon}
          accentColor="#0369A1"
        />
        <ProgressCard
          title="Rejected Resources"
          value={rejectedCount}
          subtitle="Review feedback provided below"
          icon={HighlightOffIcon}
          accentColor="#B91C1C"
        />
      </Box>

      {/* Submission Activity Chart */}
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
            Submission & Approval Activity
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Monthly resources submitted vs. approved across the last 6 months
          </Typography>
        </Box>
        {hasActivity ? (
          <Box sx={{ width: '100%', height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activity} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="submitted" name="Submitted" fill="#0F2744" radius={[4, 4, 0, 0]} />
                <Bar dataKey="approved" name="Approved" fill="#0D9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        ) : (
          <Box
            sx={{
              minHeight: 180,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              color: 'text.secondary',
            }}
          >
            <Typography variant="body2">
              No submission activity yet. Submit a resource to start tracking your progress.
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Recent Submissions */}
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
            Recent Submissions
          </Typography>
          <Button
            size="small"
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate('/contributor/submissions')}
          >
            All Submissions
          </Button>
        </Box>

        <TableContainer>
          <Table size="small" aria-label="Recent resource submissions">
            <TableHead>
              <TableRow>
                <TableCell>Resource Title</TableCell>
                <TableCell>Format</TableCell>
                <TableCell>Submitted</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {submissions.slice(0, 5).map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{item.title}</TableCell>
                  <TableCell>{item.format} · {item.language}</TableCell>
                  <TableCell className="tabular-nums">{item.submittedAt}</TableCell>
                  <TableCell>
                    <StatusBadge status={item.status} />
                  </TableCell>
                </TableRow>
              ))}
              {submissions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    You haven’t submitted any resources yet.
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

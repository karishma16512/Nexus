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
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingIndicator from '../../components/LoadingIndicator';
import EmptyState from '../../components/EmptyState';
import { resourceService } from '../../services/resourceService';
import { REVIEW_STATUSES } from '../../services/mockData';

export default function ReviewHistory() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [decisionFilter, setDecisionFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    resourceService
      .getAllSubmissionsForReview()
      .then((all) => {
        if (!active) return;
        const completed = all.filter((r) => r.status !== REVIEW_STATUSES.PENDING);
        setHistory(completed);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const tabs = ['All', 'Approved', 'Needs Changes', 'Rejected'];
  const filtered =
    decisionFilter === 'All'
      ? history
      : history.filter((item) => item.status === decisionFilter);

  return (
    <DashboardLayout
      title="Review History"
      subtitle="Audit log of previously evaluated submissions and reviewer decisions"
    >
      <Box
        role="tablist"
        aria-label="Filter review history by decision"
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
        {tabs.map((tab) => {
          const active = decisionFilter === tab;
          return (
            <Button
              key={tab}
              role="tab"
              aria-selected={active}
              size="small"
              onClick={() => setDecisionFilter(tab)}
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
        <LoadingIndicator message="Loading review history..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No review decisions in this category"
          description="Evaluated submissions will appear here once reviewed."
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
            <Table aria-label="Review history table">
              <TableHead>
                <TableRow>
                  <TableCell>Resource Title</TableCell>
                  <TableCell>Contributor</TableCell>
                  <TableCell>Reviewed Date</TableCell>
                  <TableCell>Decision</TableCell>
                  <TableCell>Reviewer Comments</TableCell>
                  <TableCell align="right">Details</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {item.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.format} · {item.language}
                      </Typography>
                    </TableCell>
                    <TableCell>{item.contributorName}</TableCell>
                    <TableCell className="tabular-nums">
                      {item.reviewedAt || item.submittedAt}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 280 }}>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {item.feedback || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        startIcon={<VisibilityOutlinedIcon />}
                        onClick={() => navigate(`/reviewer/reviews/${item.id}`)}
                      >
                        Inspect
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </DashboardLayout>
  );
}

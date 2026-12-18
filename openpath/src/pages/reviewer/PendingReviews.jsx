import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingIndicator from '../../components/LoadingIndicator';
import EmptyState from '../../components/EmptyState';
import { resourceService } from '../../services/resourceService';
import { REVIEW_STATUSES } from '../../services/mockData';

export default function PendingReviews() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [formatFilter, setFormatFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    resourceService
      .getAllSubmissionsForReview()
      .then((all) => {
        if (!active) return;
        const queue = all.filter(
          (r) =>
            r.status === REVIEW_STATUSES.PENDING ||
            r.status === REVIEW_STATUSES.NEEDS_CHANGES
        );
        setItems(queue);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    formatFilter === 'All' ? items : items.filter((r) => r.format === formatFilter);

  return (
    <DashboardLayout
      title="Pending Reviews"
      subtitle="Verify external URLs, language metadata, and accessibility compliance before publishing"
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          mb: 3,
        }}
      >
        <Typography variant="body2" color="text.secondary" className="tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'submission' : 'submissions'} in queue
        </Typography>

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="pending-format-label">Filter by Format</InputLabel>
          <Select
            labelId="pending-format-label"
            id="pending-format-select"
            label="Filter by Format"
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value)}
          >
            <MenuItem value="All">All Formats</MenuItem>
            <MenuItem value="PDF">PDF</MenuItem>
            <MenuItem value="Video">Video</MenuItem>
            <MenuItem value="Article">Article</MenuItem>
            <MenuItem value="Website">Website</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <LoadingIndicator message="Loading review queue..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={PendingActionsOutlinedIcon}
          title="No pending reviews"
          description="All contributor submissions in this category have been audited."
          actionLabel="View Review History"
          onAction={() => navigate('/reviewer/history')}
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
            <Table aria-label="Pending reviews table">
              <TableHead>
                <TableRow>
                  <TableCell>Resource Title</TableCell>
                  <TableCell>Contributor</TableCell>
                  <TableCell>Submission Date</TableCell>
                  <TableCell>Resource Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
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
                        {item.language} · {item.level}
                      </Typography>
                    </TableCell>
                    <TableCell>{item.contributorName}</TableCell>
                    <TableCell className="tabular-nums">{item.submittedAt}</TableCell>
                    <TableCell>{item.format}</TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        startIcon={<RateReviewOutlinedIcon />}
                        onClick={() => navigate(`/reviewer/reviews/${item.id}`)}
                      >
                        View Details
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

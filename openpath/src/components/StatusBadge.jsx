import { Box } from '@mui/material';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import EditNoteIcon from '@mui/icons-material/EditNote';
import DraftsOutlinedIcon from '@mui/icons-material/DraftsOutlined';

const STATUS_STYLES = {
  Approved: {
    bg: '#ECFDF5',
    border: '#A7F3D0',
    color: '#065F46',
    Icon: CheckCircleOutlinedIcon,
  },
  Pending: {
    bg: '#EFF6FF',
    border: '#BFDBFE',
    color: '#1E40AF',
    Icon: HourglassEmptyIcon,
  },
  Rejected: {
    bg: '#FEF2F2',
    border: '#FECACA',
    color: '#991B1B',
    Icon: HighlightOffIcon,
  },
  'Needs Changes': {
    bg: '#FFFBEB',
    border: '#FDE68A',
    color: '#92400E',
    Icon: EditNoteIcon,
  },
  Draft: {
    bg: '#F1F5F9',
    border: '#CBD5E1',
    color: '#334155',
    Icon: DraftsOutlinedIcon,
  },
};

export default function StatusBadge({ status }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  const { bg, border, color, Icon } = config;

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1.25,
        py: 0.5,
        borderRadius: '6px',
        backgroundColor: bg,
        border: `1px solid ${border}`,
        color,
        fontSize: '0.75rem',
        fontWeight: 600,
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
      }}
    >
      <Icon sx={{ fontSize: 15 }} aria-hidden="true" />
      <span>{status}</span>
    </Box>
  );
}

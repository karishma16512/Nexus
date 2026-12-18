import { Box, Card, CardContent, LinearProgress, Typography } from '@mui/material';

export default function ProgressCard({
  title,
  value,
  subtitle,
  icon: Icon,
  progress,
  accentColor = '#0D9488',
}) {
  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
            mb: 1.5,
          }}
        >
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', fontWeight: 500 }}
          >
            {title}
          </Typography>
          {Icon && (
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: '#F1F5F9',
                color: accentColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              <Icon sx={{ fontSize: 20 }} />
            </Box>
          )}
        </Box>

        <Typography
          variant="h4"
          className="tabular-nums"
          sx={{
            fontWeight: 700,
            color: 'text.primary',
            mb: 0.75,
            fontSize: '1.75rem',
          }}
        >
          {value}
        </Typography>

        {typeof progress === 'number' && (
          <Box sx={{ mt: 1.5, mb: 1 }}>
            <LinearProgress
              variant="determinate"
              value={Math.min(100, Math.max(0, progress))}
              aria-label={`${title} ${progress}%`}
              sx={{
                height: 6,
                borderRadius: 3,
                bgcolor: '#E2E8F0',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: accentColor,
                  borderRadius: 3,
                },
              }}
            />
          </Box>
        )}

        {subtitle && (
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';

export default function ResourceCard({
  resource,
  isBookmarked = false,
  onToggleBookmark,
  onViewDetails,
  progress,
}) {
  const accessFeatures = [];
  if (resource.accessibility?.screenReader) accessFeatures.push('Screen Reader');
  if (resource.accessibility?.captions) accessFeatures.push('Captions');
  if (resource.accessibility?.transcript) accessFeatures.push('Transcript');
  if (resource.accessibility?.keyboardNav) accessFeatures.push('Keyboard Nav');
  if (resource.accessibility?.altText) accessFeatures.push('Alt Text');

  return (
    <Card
      elevation={0}
      className="op-card-hover"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
      }}
    >
      <CardContent
        sx={{
          p: 3,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 1.5,
            mb: 1,
          }}
        >
          <Typography
            variant="caption"
            sx={{ color: 'secondary.dark', fontWeight: 600 }}
          >
            {resource.format} · {resource.language} · {resource.level}
          </Typography>

          {onToggleBookmark && (
            <Tooltip title={isBookmarked ? 'Remove bookmark' : 'Bookmark resource'}>
              <IconButton
                size="small"
                onClick={() => onToggleBookmark(resource.id)}
                aria-label={
                  isBookmarked
                    ? `Remove ${resource.title} from bookmarks`
                    : `Bookmark ${resource.title}`
                }
                sx={{
                  color: isBookmarked ? 'secondary.main' : 'text.secondary',
                  mt: -0.5,
                  mr: -0.5,
                }}
              >
                {isBookmarked ? <BookmarkIcon fontSize="small" /> : <BookmarkBorderIcon fontSize="small" />}
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <Typography
          variant="h6"
          component="h3"
          sx={{
            fontWeight: 700,
            fontSize: '1.0625rem',
            lineHeight: 1.35,
            color: 'text.primary',
            mb: 1,
          }}
        >
          {resource.title}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            lineHeight: 1.6,
            mb: 2,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {resource.description}
        </Typography>

        <Box sx={{ mt: 'auto' }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              color: 'text.secondary',
              fontSize: '0.8125rem',
              mb: 1.5,
            }}
          >
            <AccessibilityNewIcon sx={{ fontSize: 16, color: 'secondary.main' }} aria-hidden="true" />
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {accessFeatures.length > 0
                ? accessFeatures.slice(0, 3).join(' · ') +
                  (accessFeatures.length > 3 ? ` +${accessFeatures.length - 3} more` : '')
                : 'Accessibility information not verified'}
            </Typography>
          </Box>

          <Divider sx={{ mb: 1.75 }} />

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
            }}
          >
            <Typography
              variant="caption"
              className="tabular-nums"
              sx={{ color: 'text.secondary', fontWeight: 500 }}
            >
              {resource.durationMinutes} min ·{' '}
              {typeof resource.downloadSizeMb === 'number'
                ? `${resource.downloadSizeMb} MB`
                : 'download size varies'}
              {typeof progress === 'number' && progress > 0 ? ` · ${progress}% done` : ''}
            </Typography>

            <Button
              size="small"
              variant="outlined"
              color="primary"
              endIcon={<ArrowForwardIcon fontSize="small" />}
              onClick={() => onViewDetails(resource.id)}
              sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
            >
              View Details
            </Button>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Typography,
} from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

export const DEFAULT_FILTERS = {
  language: 'All',
  level: 'All',
  format: 'All',
  duration: 'All',
  downloadSize: 'All',
  lowBandwidthOnly: false,
  accessibility: [],
};

export default function FilterPanel({ filters, onChange, onReset }) {
  const handleSelectChange = (field) => (event) => {
    onChange({ ...filters, [field]: event.target.value });
  };

  return (
    <Paper
      elevation={0}
      component="section"
      aria-label="Resource filters"
      sx={{
        p: 3,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        bgcolor: 'background.paper',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2.5,
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary' }}>
          Filter Resources
        </Typography>
        <Button
          size="small"
          startIcon={<RestartAltIcon />}
          onClick={onReset}
          sx={{ color: 'text.secondary' }}
        >
          Reset
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
        <FormControl fullWidth size="small">
          <InputLabel id="filter-language-label">Language</InputLabel>
          <Select
            labelId="filter-language-label"
            id="filter-language"
            value={filters.language}
            label="Language"
            onChange={handleSelectChange('language')}
          >
            <MenuItem value="All">All Languages</MenuItem>
            <MenuItem value="English">English</MenuItem>
            <MenuItem value="Spanish">Spanish</MenuItem>
            <MenuItem value="French">French</MenuItem>
            <MenuItem value="Hindi">Hindi</MenuItem>
            <MenuItem value="Swahili">Swahili</MenuItem>
            <MenuItem value="Arabic">Arabic</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth size="small">
          <InputLabel id="filter-level-label">Learning Level</InputLabel>
          <Select
            labelId="filter-level-label"
            id="filter-level"
            value={filters.level}
            label="Learning Level"
            onChange={handleSelectChange('level')}
          >
            <MenuItem value="All">All Levels</MenuItem>
            <MenuItem value="Beginner">Beginner</MenuItem>
            <MenuItem value="Intermediate">Intermediate</MenuItem>
            <MenuItem value="Advanced">Advanced</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth size="small">
          <InputLabel id="filter-format-label">Resource Format</InputLabel>
          <Select
            labelId="filter-format-label"
            id="filter-format"
            value={filters.format}
            label="Resource Format"
            onChange={handleSelectChange('format')}
          >
            <MenuItem value="All">All Formats</MenuItem>
            <MenuItem value="PDF">PDF Document</MenuItem>
            <MenuItem value="Video">Video</MenuItem>
            <MenuItem value="Article">Article</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth size="small">
          <InputLabel id="filter-duration-label">Estimated Duration</InputLabel>
          <Select
            labelId="filter-duration-label"
            id="filter-duration"
            value={filters.duration}
            label="Estimated Duration"
            onChange={handleSelectChange('duration')}
          >
            <MenuItem value="All">Any Duration</MenuItem>
            <MenuItem value="under30">Under 30 minutes</MenuItem>
            <MenuItem value="30to60">30 – 60 minutes</MenuItem>
            <MenuItem value="60to180">1 – 3 hours</MenuItem>
            <MenuItem value="over180">Over 3 hours</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth size="small">
          <InputLabel id="filter-size-label">Download Size & Data</InputLabel>
          <Select
            labelId="filter-size-label"
            id="filter-size"
            value={filters.downloadSize}
            label="Download Size & Data"
            onChange={handleSelectChange('downloadSize')}
          >
            <MenuItem value="All">Any Data Size</MenuItem>
            <MenuItem value="low">Low data (≤ 5 MB)</MenuItem>
            <MenuItem value="medium">Moderate (5 – 25 MB)</MenuItem>
            <MenuItem value="large">Full media (&gt; 25 MB)</MenuItem>
          </Select>
        </FormControl>

        <FormControl component="fieldset" variant="standard">
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={filters.lowBandwidthOnly}
                onChange={(event) =>
                  onChange({ ...filters, lowBandwidthOnly: event.target.checked })
                }
                color="secondary"
              />
            }
            label={
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Low-bandwidth friendly
              </Typography>
            }
          />
          <FormHelperText sx={{ mt: -0.5 }}>
            Includes text-first resources and streams with adjustable quality. Unknown file sizes are
            excluded when a download-size limit is selected.
          </FormHelperText>
        </FormControl>

      </Box>
    </Paper>
  );
}

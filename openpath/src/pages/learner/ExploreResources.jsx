import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Drawer,
  Typography,
} from '@mui/material';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import SearchBar from '../../components/SearchBar';
import FilterPanel, { DEFAULT_FILTERS } from '../../components/FilterPanel';
import ResourceCard from '../../components/ResourceCard';
import LoadingIndicator from '../../components/LoadingIndicator';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { resourceService } from '../../services/resourceService';
import { ROLES } from '../../services/mockData';

export default function ExploreResources() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [resources, setResources] = useState([]);
  const [alternativeResources, setAlternativeResources] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [progressMap, setProgressMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [guestPrompt, setGuestPrompt] = useState(false);

  const isLearner = user?.role === ROLES.LEARNER;

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      resourceService.getApprovedResources({ ...filters, query }),
      isLearner ? resourceService.getLearnerState(user.id) : Promise.resolve(null),
      filters.format === 'Video'
        ? resourceService.getApprovedResources({ ...filters, format: 'All', query })
        : Promise.resolve([]),
    ])
      .then(([list, state, alternatives]) => {
        if (!active) return;
        setResources(list);
        setAlternativeResources(
          filters.format === 'Video'
            ? alternatives.filter((resource) => resource.format === 'Website')
            : []
        );
        if (state) {
          setBookmarks(state.bookmarks || []);
          setProgressMap(state.resourceProgressMap || {});
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, filters, isLearner, user?.id]);

  const handleQueryChange = (val) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val.trim() }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleReset = () => {
    setQuery('');
    setFilters(DEFAULT_FILTERS);
    setSearchParams({}, { replace: true });
  };

  const handleToggleBookmark = async (resourceId) => {
    if (!isLearner) {
      setGuestPrompt(true);
      return;
    }
    const updated = await resourceService.toggleBookmark(user.id, resourceId);
    setBookmarks(updated.bookmarks || []);
  };

  const handleViewDetails = (resourceId) => {
    if (isLearner) {
      navigate(`/learner/resources/${resourceId}`);
    } else {
      navigate(`/resources/${resourceId}`);
    }
  };

  const content = (
    <Box>
      {guestPrompt && (
        <Alert
          severity="info"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={() => navigate('/login')}>
              Sign In
            </Button>
          }
          onClose={() => setGuestPrompt(false)}
        >
          Sign in with a Learner account to save bookmarks and track progress across devices.
        </Alert>
      )}

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 1.5,
          mb: 3,
          alignItems: { sm: 'center' },
        }}
      >
        <Box sx={{ flex: 1 }}>
          <SearchBar
            value={query}
            onChange={handleQueryChange}
            placeholder="Search by topic, language, subject, or keyword..."
          />
        </Box>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<TuneOutlinedIcon />}
          onClick={() => setMobileFiltersOpen(true)}
          sx={{ display: { md: 'none' }, whiteSpace: 'nowrap', minHeight: 48 }}
        >
          Filters
        </Button>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '280px 1fr' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <Box sx={{ display: { xs: 'none', md: 'block' }, position: 'sticky', top: 88 }}>
          <FilterPanel filters={filters} onChange={setFilters} onReset={handleReset} />
        </Box>

        <Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: 2,
            }}
          >
            <Typography variant="body2" color="text.secondary" className="tabular-nums">
              Showing {resources.length} verified {resources.length === 1 ? 'resource' : 'resources'}
            </Typography>
          </Box>

          {loading ? (
            <LoadingIndicator message="Filtering learning catalog..." />
          ) : filters.format === 'Video' && resources.length === 0 ? (
            <Box>
              <EmptyState
                title="No video resources available"
                description="We couldn't find any verified video resources matching your selected topic and filters."
                actionLabel="Explore All Formats"
                onAction={() =>
                  setFilters((current) => ({ ...current, format: 'All' }))
                }
              />
              {alternativeResources.length > 0 && (
                <Box sx={{ mt: 4 }}>
                  <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 0.75 }}>
                    Available Alternative Resources
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                    These verified websites match your search and other filters. They are alternatives, not videos.
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                      gap: 3,
                    }}
                  >
                    {alternativeResources.map((resource) => (
                      <ResourceCard
                        key={resource.id}
                        resource={resource}
                        isBookmarked={bookmarks.includes(resource.id)}
                        onToggleBookmark={handleToggleBookmark}
                        onViewDetails={handleViewDetails}
                        progress={progressMap[resource.id]}
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          ) : resources.length === 0 ? (
            <EmptyState
              title="No matching resources found"
              description="Try broadening your language, duration, format, or data-size filters to discover more open materials."
              actionLabel="Reset All Filters"
              onAction={handleReset}
            />
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                gap: 3,
              }}
            >
              {resources.map((res) => (
                <ResourceCard
                  key={res.id}
                  resource={res}
                  isBookmarked={bookmarks.includes(res.id)}
                  onToggleBookmark={handleToggleBookmark}
                  onViewDetails={handleViewDetails}
                  progress={progressMap[res.id]}
                />
              ))}
            </Box>
          )}
        </Box>
      </Box>

      <Drawer
        anchor="left"
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        slotProps={{ paper: { sx: { width: 300, p: 2 } } }}
      >
        <FilterPanel filters={filters} onChange={setFilters} onReset={handleReset} />
        <Button
          fullWidth
          variant="contained"
          color="secondary"
          sx={{ mt: 2 }}
          onClick={() => setMobileFiltersOpen(false)}
        >
          Apply Filters
        </Button>
      </Drawer>
    </Box>
  );

  if (isLearner) {
    return (
      <DashboardLayout
        title="Explore Resources"
        subtitle="Filter by language, learning level, format, duration, download size, and bandwidth"
      >
        {content}
      </DashboardLayout>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Navbar />
      <Container component="main" maxWidth="lg" sx={{ flex: 1, py: { xs: 4, md: 5 } }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" component="h1" sx={{ fontWeight: 700, mb: 1 }}>
            Explore Accessible Resources
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Discover vetted educational materials filtered by bandwidth, language, and assistive compatibility.
          </Typography>
        </Box>
        {content}
      </Container>
      <Footer />
    </Box>
  );
}

import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import BookmarkBorderOutlinedIcon from '@mui/icons-material/BookmarkBorderOutlined';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import ResourceCard from '../../components/ResourceCard';
import LoadingIndicator from '../../components/LoadingIndicator';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { resourceService } from '../../services/resourceService';

export default function MyBookmarks() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookmarkedResources, setBookmarkedResources] = useState([]);
  const [progressMap, setProgressMap] = useState({});
  const [loading, setLoading] = useState(true);

  const loadBookmarks = async () => {
    setLoading(true);
    try {
      const [allResources, state] = await Promise.all([
        resourceService.getApprovedResources(),
        resourceService.getLearnerState(user.id),
      ]);
      const filtered = allResources.filter((r) => state.bookmarks.includes(r.id));
      setBookmarkedResources(filtered);
      setProgressMap(state.resourceProgressMap || {});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookmarks();
  }, [user.id]);

  const handleRemoveBookmark = async (resourceId) => {
    await resourceService.toggleBookmark(user.id, resourceId);
    setBookmarkedResources((prev) => prev.filter((item) => item.id !== resourceId));
  };

  return (
    <DashboardLayout
      title="My Bookmarks"
      subtitle="Saved learning materials for offline planning and quick return"
    >
      {loading ? (
        <LoadingIndicator message="Loading bookmarked resources..." />
      ) : bookmarkedResources.length === 0 ? (
        <EmptyState
          icon={BookmarkBorderOutlinedIcon}
          title="No bookmarked resources yet"
          description="Save PDFs, videos, or articles while browsing the catalog so you can revisit them anytime."
          actionLabel="Explore Catalog"
          onAction={() => navigate('/learner/explore')}
        />
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            gap: 3,
          }}
        >
          {bookmarkedResources.map((res) => (
            <ResourceCard
              key={res.id}
              resource={res}
              isBookmarked
              onToggleBookmark={handleRemoveBookmark}
              onViewDetails={(id) => navigate(`/learner/resources/${id}`)}
              progress={progressMap[res.id]}
            />
          ))}
        </Box>
      )}
    </DashboardLayout>
  );
}

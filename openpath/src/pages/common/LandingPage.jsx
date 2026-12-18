import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Typography,
} from '@mui/material';
import TranslateOutlinedIcon from '@mui/icons-material/TranslateOutlined';
import AccessibilityNewOutlinedIcon from '@mui/icons-material/AccessibilityNewOutlined';
import SignalCellularAltOutlinedIcon from '@mui/icons-material/SignalCellularAltOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const HERO_IMG = '/src/assets/images/hero_openpath_learning_1797573749614.jpg';
const MEDIA_IMG = '/src/assets/images/feature_accessible_media_1797573750518.jpg';
const REVIEW_IMG = '/src/assets/images/feature_curriculum_review_1797573750100.jpg';

function ImageFrame({ src, alt, fallbackTitle, aspectRatio = '16 / 10' }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <Box
        sx={{
          aspectRatio,
          width: '100%',
          borderRadius: 3,
          bgcolor: '#0F2744',
          color: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: 4,
          textAlign: 'center',
          border: '1px solid #1E3A5F',
        }}
      >
        <AccessibilityNewOutlinedIcon sx={{ fontSize: 40, color: '#14B8A6', mb: 1.5 }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {fallbackTitle}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      sx={{
        width: '100%',
        height: '100%',
        aspectRatio,
        objectFit: 'cover',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        display: 'block',
      }}
    />
  );
}

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      <Box id="main-content" component="main" tabIndex={-1} sx={{ flex: 1 }}>
        {/* Hero Section */}
        <Box sx={{ bgcolor: '#FFFFFF', borderBottom: '1px solid', borderColor: 'divider', py: { xs: 6, md: 9 } }}>
          <Container maxWidth="lg">
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', lg: '1.05fr 0.95fr' },
                gap: { xs: 4, lg: 6 },
                alignItems: 'center',
              }}
            >
              <Box>
                <Typography
                  variant="body2"
                  sx={{ color: 'secondary.dark', fontWeight: 600, mb: 1.5 }}
                >
                  Open Educational Discovery · WCAG 2.2 Aligned
                </Typography>
                <Typography
                  variant="h1"
                  component="h1"
                  sx={{
                    fontSize: 'clamp(2.125rem, 4vw, 3.25rem)',
                    lineHeight: 1.12,
                    mb: 2.5,
                  }}
                >
                  Quality learning resources matched to your language, bandwidth, and access needs.
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '1.0625rem',
                    lineHeight: 1.7,
                    maxWidth: 560,
                    mb: 4,
                  }}
                >
                  OpenPath helps learners find verified PDFs, captioned videos, and low-data guides,
                  while enabling contributors and accessibility reviewers to maintain trusted educational pathways.
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                  <Button
                    variant="contained"
                    color="secondary"
                    size="large"
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => navigate('/register')}
                    sx={{ px: 3.5, py: 1.35 }}
                  >
                    Get Started
                  </Button>
                  <Button
                    variant="outlined"
                    color="primary"
                    size="large"
                    onClick={() => navigate('/login')}
                    sx={{ px: 3, py: 1.35 }}
                  >
                    Sign In
                  </Button>
                </Box>
              </Box>

              <Box sx={{ height: { xs: 280, sm: 360, lg: 420 } }}>
                <ImageFrame
                  src={HERO_IMG}
                  alt="Diverse learners studying together with laptops, headphones, and textbooks in a sunlit university library"
                  fallbackTitle="Inclusive Learning Commons"
                />
              </Box>
            </Box>
          </Container>
        </Box>

        {/* Features & Benefits */}
        <Box sx={{ py: { xs: 5, md: 7 }, bgcolor: '#FFFFFF', borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Container maxWidth="lg">
            <Box sx={{ maxWidth: 640, mb: 5 }}>
              <Typography variant="h4" component="h2" sx={{ fontWeight: 700, mb: 1.5 }}>
                Built around real-world learning constraints
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Every catalog entry carries verified metadata so learners never waste time or mobile data on inaccessible materials.
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
                gap: 3,
              }}
            >
              {[
                {
                  Icon: SignalCellularAltOutlinedIcon,
                  title: 'Bandwidth Transparency',
                  body: 'See exact file sizes and offline readiness before opening a PDF, article, or video module.',
                },
                {
                  Icon: TranslateOutlinedIcon,
                  title: 'Multilingual Discovery',
                  body: 'Search across English, Spanish, French, Hindi, Swahili, and Arabic learning collections.',
                },
                {
                  Icon: AccessibilityNewOutlinedIcon,
                  title: 'Verified Accessibility',
                  body: 'Filter by screen-reader compatibility, captions, transcripts, keyboard navigation, and alt text.',
                },
                {
                  Icon: RouteOutlinedIcon,
                  title: 'Structured Pathways',
                  body: 'Enroll in curated learning paths that sequence foundational concepts into advanced mastery.',
                },
              ].map(({ Icon, title, body }) => (
                <Card key={title} elevation={0} sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: '#F1F5F9',
                        color: 'secondary.dark',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2,
                      }}
                      aria-hidden="true"
                    >
                      <Icon />
                    </Box>
                    <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 1, fontSize: '1.0625rem' }}>
                      {title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                      {body}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Container>
        </Box>

        {/* Accessibility & Multilingual Learning */}
        <Box id="accessibility" sx={{ py: { xs: 6, md: 9 } }}>
          <Container maxWidth="lg">
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
                gap: { xs: 4, lg: 6 },
                alignItems: 'center',
              }}
            >
              <Box sx={{ height: { xs: 260, sm: 340 } }}>
                <ImageFrame
                  src={MEDIA_IMG}
                  alt="Tablet showing educational diagrams next to printed study notes and studio headphones"
                  fallbackTitle="Multimodal Accessible Study"
                  aspectRatio="4 / 3"
                />
              </Box>

              <Box>
                <Typography variant="body2" sx={{ color: 'secondary.dark', fontWeight: 600, mb: 1 }}>
                  Accessibility & Multilingual Standards
                </Typography>
                <Typography variant="h4" component="h2" sx={{ fontWeight: 700, mb: 2 }}>
                  Every learner deserves clear formats and assistive parity.
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.75, mb: 3 }}>
                  Before any contributor resource enters the public catalog, our peer reviewers audit five core
                  accessibility dimensions: screen reader structure, synchronized captions, full text transcripts,
                  keyboard-only navigation, and meaningful alternative text.
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                  <Box sx={{ p: 2.5, bgcolor: '#FFFFFF', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                    <Typography variant="h5" className="tabular-nums" sx={{ fontWeight: 700, color: 'primary.main' }}>
                      6+ Languages
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Indexed with native script & audio support
                    </Typography>
                  </Box>
                  <Box sx={{ p: 2.5, bgcolor: '#FFFFFF', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                    <Typography variant="h5" className="tabular-nums" sx={{ fontWeight: 700, color: 'secondary.dark' }}>
                      5-Point Audit
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Verified by dedicated Content Reviewers
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Container>
        </Box>

        {/* How OpenPath Works */}
        <Box id="how-it-works" sx={{ py: { xs: 6, md: 9 }, bgcolor: '#FFFFFF', borderTop: '1px solid', borderColor: 'divider' }}>
          <Container maxWidth="lg">
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
                gap: { xs: 4, lg: 6 },
                alignItems: 'center',
              }}
            >
              <Box>
                <Typography variant="body2" sx={{ color: 'secondary.dark', fontWeight: 600, mb: 1 }}>
                  How OpenPath Works
                </Typography>
                <Typography variant="h4" component="h2" sx={{ fontWeight: 700, mb: 3 }}>
                  Three collaborative roles keep learning open and reliable.
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {[
                    {
                      step: '01. Learners Discover & Track',
                      desc: 'Filter resources by language, level, duration, data footprint, and assistive needs. Bookmark favorites and enroll in guided learning paths.',
                    },
                    {
                      step: '02. Contributors Curate & Submit',
                      desc: 'Educators submit open resources with detailed duration, download size, and accessibility metadata or save drafts while preparing materials.',
                    },
                    {
                      step: '03. Reviewers Verify Quality',
                      desc: 'Content reviewers inspect links, run the accessibility checklist, approve qualified resources, or return actionable revision notes.',
                    },
                  ].map((item, idx) => (
                    <Box key={item.step}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main', mb: 0.5 }}>
                        {item.step}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                        {item.desc}
                      </Typography>
                      {idx < 2 && <Divider sx={{ mt: 2.5 }} />}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box sx={{ height: { xs: 260, sm: 340 } }}>
                <ImageFrame
                  src={REVIEW_IMG}
                  alt="Organized curriculum index cards beside a laptop displaying analytical progress charts"
                  fallbackTitle="Peer-Reviewed Curriculum Governance"
                  aspectRatio="4 / 3"
                />
              </Box>
            </Box>
          </Container>
        </Box>

        {/* Bottom CTA */}
        <Box sx={{ py: { xs: 6, md: 8 }, bgcolor: '#F1F5F9', borderTop: '1px solid', borderColor: 'divider' }}>
          <Container maxWidth="md" sx={{ textAlign: 'center' }}>
            <Typography variant="h4" component="h2" sx={{ fontWeight: 700, mb: 1.5 }}>
              Start learning or contributing today
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3.5 }}>
              Join as a Learner to track progress across accessible pathways, or register as a Content Contributor to share verified educational resources.
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Button
                variant="contained"
                color="secondary"
                size="large"
                onClick={() => navigate('/register')}
                sx={{ px: 4 }}
              >
                Create Free Account
              </Button>
              <Button
                variant="outlined"
                color="primary"
                size="large"
                onClick={() => navigate('/login')}
                sx={{ px: 3.5 }}
              >
                Sign In to Workspace
              </Button>
            </Box>
          </Container>
        </Box>
      </Box>

      <Footer />
    </Box>
  );
}

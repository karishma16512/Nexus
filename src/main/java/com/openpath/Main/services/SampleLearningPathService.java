package com.openpath.Main.services;

import com.openpath.Main.Repositories.LearningPathRepository;
import com.openpath.Main.Repositories.LearningResourceRepository;
import com.openpath.Main.Repositories.PathItemRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.models.LearningPath;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.models.PathItem;
import com.openpath.Main.models.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class SampleLearningPathService {

    private static final Map<String, Boolean> NO_ACCESSIBILITY_CLAIMS = Map.of(
            "screenReader", false,
            "captions", false,
            "transcript", false,
            "keyboardNav", false,
            "altText", false);

    private final UserRepository userRepository;
    private final LearningPathRepository pathRepository;
    private final LearningResourceRepository resourceRepository;
    private final PathItemRepository pathItemRepository;
    private final tools.jackson.databind.ObjectMapper objectMapper;

    public SampleLearningPathService(
            UserRepository userRepository,
            LearningPathRepository pathRepository,
            LearningResourceRepository resourceRepository,
            PathItemRepository pathItemRepository,
            tools.jackson.databind.ObjectMapper objectMapper) {
        this.userRepository = userRepository;
        this.pathRepository = pathRepository;
        this.resourceRepository = resourceRepository;
        this.pathItemRepository = pathItemRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public void ensureSamplePaths() {
        List<PathDefinition> paths = sampleDefinitions();
        if (!needsSamples(paths)) {
            return;
        }

        User contentOwner = findContentOwner();
        if (contentOwner == null) {
            throw new IllegalStateException(
                    "Create an active account before loading sample learning paths");
        }

        for (PathDefinition definition : paths) {
            LearningPath path = pathRepository
                    .findFirstByTitleIgnoreCase(definition.title())
                    .orElseGet(() -> {
                        LearningPath newPath = new LearningPath();
                        newPath.setCreator(contentOwner);
                        newPath.setTitle(definition.title());
                        newPath.setDescription(definition.description());
                        newPath.setStatus("PUBLISHED");
                        return pathRepository.save(newPath);
                    });
            if (!"PUBLISHED".equalsIgnoreCase(path.getStatus())) {
                path.setStatus("PUBLISHED");
                pathRepository.save(path);
            }

            List<PathItem> existingItems = pathItemRepository
                    .findByLearningPath_PathIdOrderBySequenceNoAsc(path.getPathId());
            int nextSequence = existingItems.stream()
                    .map(PathItem::getSequenceNo)
                    .filter(sequence -> sequence != null)
                    .mapToInt(Integer::intValue)
                    .max().orElse(0) + 1;
            for (ResourceDefinition resourceDefinition : definition.resources()) {
                LearningResource resource = resourceRepository
                        .findFirstByTitleIgnoreCase(resourceDefinition.title())
                        .orElseGet(() -> createSampleResource(
                                contentOwner, resourceDefinition));
                boolean alreadyIncluded = existingItems.stream()
                        .anyMatch(item -> item.getResource().getResourceId()
                                .equals(resource.getResourceId()));
                if (!alreadyIncluded) {
                    PathItem item = new PathItem();
                    item.setLearningPath(path);
                    item.setResource(resource);
                    item.setSequenceNo(nextSequence++);
                    pathItemRepository.save(item);
                }
            }
        }
    }

    private boolean needsSamples(List<PathDefinition> paths) {
        for (PathDefinition definition : paths) {
            var path = pathRepository.findFirstByTitleIgnoreCase(definition.title());
            if (path.isEmpty()) {
                return true;
            }
            List<PathItem> items = pathItemRepository
                    .findByLearningPath_PathIdOrderBySequenceNoAsc(path.get().getPathId());
            for (ResourceDefinition resourceDefinition : definition.resources()) {
                var resource = resourceRepository
                        .findFirstByTitleIgnoreCase(resourceDefinition.title());
                if (resource.isEmpty()
                        || items.stream().noneMatch(item -> item.getResource().getResourceId()
                        .equals(resource.get().getResourceId()))) {
                    return true;
                }
            }
        }
        return false;
    }

    private User findContentOwner() {
        List<User> activeUsers = userRepository.findAll().stream()
                .filter(user -> "ACTIVE".equalsIgnoreCase(user.getAccountStatus()))
                .toList();
        return activeUsers.stream()
                .filter(user -> "CONTRIBUTOR".equalsIgnoreCase(user.getRole()))
                .findFirst()
                .or(() -> activeUsers.stream()
                        .filter(user -> "ADMIN".equalsIgnoreCase(user.getRole()))
                        .findFirst())
                .or(() -> activeUsers.stream().findFirst())
                .orElse(null);
    }

    private LearningResource createSampleResource(
            User contentOwner, ResourceDefinition definition) {
        LearningResource resource = new LearningResource();
        resource.setContributor(contentOwner);
        resource.setTitle(definition.title());
        resource.setDescription(definition.description());
        resource.setTopic(definition.topic());
        resource.setLanguage("English");
        resource.setLevel("Beginner");
        resource.setFormat(definition.format());
        resource.setUrl(definition.url());
        resource.setDurationMinutes(definition.durationMinutes());
        resource.setFileSizeBytes(definition.video() ? null : 0L);
        resource.setLowBandwidth(true);
        resource.setThumbnailUrl(definition.video()
                ? "https://img.youtube.com/vi/" + YouTubeApiService.extractVideoId(
                definition.url()) + "/hqdefault.jpg"
                : null);
        resource.setAccessibilityJson(writeAccessibility());
        resource.setStatus("APPROVED");
        resource.setCreatedAt(LocalDateTime.now());
        return resourceRepository.save(resource);
    }

    private String writeAccessibility() {
        try {
            return objectMapper.writeValueAsString(NO_ACCESSIBILITY_CLAIMS);
        } catch (tools.jackson.core.JacksonException exception) {
            throw new IllegalStateException("Could not encode sample accessibility metadata", exception);
        }
    }

    private List<PathDefinition> sampleDefinitions() {
        return List.of(
                new PathDefinition(
                        "Java Programming Fundamentals",
                        "Learn Java syntax, core programming concepts, and problem-solving using beginner-friendly materials.",
                        "Java",
                        List.of(
                                new ResourceDefinition("Start learning Java",
                                        "Official beginner lessons covering Java syntax and core concepts.",
                                        "Java", "Website", "https://dev.java/learn/", 90, false),
                                new ResourceDefinition("Java language tutorial",
                                        "A structured reference for Java language fundamentals.",
                                        "Java", "Article", "https://www.w3schools.com/java/", 120, false),
                                new ResourceDefinition("Java video lesson",
                                        "A short video introduction to Java programming.",
                                        "Java", "Video", "https://www.youtube.com/watch?v=RRubcjpTkks", 15, true))),
                new PathDefinition(
                        "Python Programming",
                        "Progress from Python fundamentals to reading documentation and practicing with structured lessons.",
                        "Python",
                        List.of(
                                new ResourceDefinition("Python tutorial",
                                        "The official Python tutorial introduces syntax, data structures, and modules.",
                                        "Python", "Website", "https://docs.python.org/3/tutorial/", 180, false),
                                new ResourceDefinition("Python beginner reference",
                                        "A beginner-oriented reference for Python programming.",
                                        "Python", "Article", "https://www.w3schools.com/python/", 120, false),
                                new ResourceDefinition("Python video course",
                                        "A video course introducing Python programming.",
                                        "Python", "Video", "https://www.youtube.com/watch?v=rfscVS0vtbw", 270, true))),
                new PathDefinition(
                        "Web Development",
                        "Build a foundation in HTML, CSS, JavaScript, and modern web development.",
                        "Web Development",
                        List.of(
                                new ResourceDefinition("MDN web development guide",
                                        "Learn the core building blocks of the web with MDN's beginner guide.",
                                        "Web Development", "Website",
                                        "https://developer.mozilla.org/en-US/docs/Learn_web_development", 180, false),
                                new ResourceDefinition("HTML and CSS reference",
                                        "A practical reference for HTML and CSS fundamentals.",
                                        "Web Development", "Article", "https://www.w3schools.com/html/", 120, false),
                                new ResourceDefinition("Web development video",
                                        "A video introduction to building web pages.",
                                        "Web Development", "Video",
                                        "https://www.youtube.com/watch?v=mU6anWqZJcc", 240, true))),
                new PathDefinition(
                        "SQL and Database Management",
                        "Practice SQL queries and learn relational database concepts.",
                        "Databases",
                        List.of(
                                new ResourceDefinition("MySQL documentation",
                                        "Official documentation for SQL and MySQL database concepts.",
                                        "Databases", "Website", "https://dev.mysql.com/doc/", 120, false),
                                new ResourceDefinition("PostgreSQL tutorial",
                                        "A step-by-step introduction to relational database queries.",
                                        "Databases", "Article",
                                        "https://www.postgresql.org/docs/current/tutorial.html", 90, false),
                                new ResourceDefinition("SQL video course",
                                        "A video introduction to SQL queries and database design.",
                                        "Databases", "Video",
                                        "https://www.youtube.com/watch?v=HXV3zeQKqGY", 240, true))),
                new PathDefinition(
                        "Data Structures and Algorithms",
                        "Study core data structures, algorithm design, sorting, and computational efficiency.",
                        "Computer Science",
                        List.of(
                                new ResourceDefinition("Algorithms reference",
                                        "A collection of explanations for common algorithms and data structures.",
                                        "Computer Science", "Website", "https://cp-algorithms.com/", 180, false),
                                new ResourceDefinition("VisuAlgo learning tool",
                                        "Visualize common data structures and algorithms interactively.",
                                        "Computer Science", "Website", "https://visualgo.net/en", 120, false),
                                new ResourceDefinition("Data structures video course",
                                        "A video course introducing data structures and algorithms.",
                                        "Computer Science", "Video",
                                        "https://www.youtube.com/watch?v=8hly31xKli0", 300, true))));
    }

    private record PathDefinition(
            String title, String description, String topic, List<ResourceDefinition> resources) {
    }

    private record ResourceDefinition(
            String title,
            String description,
            String topic,
            String format,
            String url,
            int durationMinutes,
            boolean video) {
    }
}

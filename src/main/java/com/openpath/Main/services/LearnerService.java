package com.openpath.Main.services;

import com.openpath.Main.Repositories.BookmarkRepository;
import com.openpath.Main.Repositories.EnrollmentRepository;
import com.openpath.Main.Repositories.LearningPathRepository;
import com.openpath.Main.Repositories.LearningResourceRepository;
import com.openpath.Main.Repositories.PathItemRepository;
import com.openpath.Main.Repositories.ResourceProgressRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.models.Bookmark;
import com.openpath.Main.models.Enrollment;
import com.openpath.Main.models.LearningPath;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.models.ResourceProgress;
import com.openpath.Main.models.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class LearnerService {

    private final UserRepository userRepository;
    private final LearningResourceRepository resourceRepository;
    private final BookmarkRepository bookmarkRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LearningPathRepository pathRepository;
    private final ResourceProgressRepository resourceProgressRepository;
    private final EnrollmentService enrollmentService;

    public LearnerService(
            UserRepository userRepository,
            LearningResourceRepository resourceRepository,
            BookmarkRepository bookmarkRepository,
            EnrollmentRepository enrollmentRepository,
            LearningPathRepository pathRepository,
            ResourceProgressRepository resourceProgressRepository,
            EnrollmentService enrollmentService) {
        this.userRepository = userRepository;
        this.resourceRepository = resourceRepository;
        this.bookmarkRepository = bookmarkRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.pathRepository = pathRepository;
        this.resourceProgressRepository = resourceProgressRepository;
        this.enrollmentService = enrollmentService;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getState(String email) {
        User learner = requireLearner(email);
        Map<String, Object> state = emptyState();

        state.put("bookmarks", bookmarkRepository.findByLearner_UserId(learner.getUserId())
                .stream()
                .map(bookmark -> ResourceApiMapper.resourceId(
                        bookmark.getResource().getResourceId()))
                .toList());
        state.put("enrolledPathIds", enrollmentRepository
                .findByLearner_UserId(learner.getUserId()).stream()
                .filter(enrollment -> "ACTIVE".equalsIgnoreCase(enrollment.getStatus()))
                .map(enrollment -> ResourceApiMapper.pathId(
                        enrollment.getLearningPath().getPathId()))
                .toList());

        List<ResourceProgress> progress =
                resourceProgressRepository.findByLearner_UserIdOrderByUpdatedAtDesc(
                        learner.getUserId());
        List<String> completed = new ArrayList<>();
        List<String> inProgress = new ArrayList<>();
        List<String> recent = new ArrayList<>();
        Map<String, Integer> progressMap = new LinkedHashMap<>();
        for (ResourceProgress entry : progress) {
            String id = ResourceApiMapper.resourceId(entry.getResource().getResourceId());
            progressMap.put(id, entry.getPercentage());
            if (entry.getPercentage() >= 100) {
                completed.add(id);
            } else if (entry.getPercentage() > 0) {
                inProgress.add(id);
            }
            if (entry.getStartedAt() != null && recent.size() < 6) {
                recent.add(id);
            }
        }
        state.put("completedResourceIds", completed);
        state.put("inProgressResourceIds", inProgress);
        state.put("recentResourceIds", recent);
        state.put("resourceProgressMap", progressMap);
        return state;
    }

    @Transactional
    public Map<String, Object> toggleBookmark(String email, String resourceRef) {
        User learner = requireLearner(email);
        Integer resourceId = ResourceApiMapper.parseId(resourceRef);
        Bookmark bookmark = bookmarkRepository
                .findByLearner_UserIdAndResource_ResourceId(learner.getUserId(), resourceId)
                .orElse(null);
        if (bookmark == null) {
            LearningResource resource = approvedResource(resourceId);
            Bookmark created = new Bookmark();
            created.setLearner(learner);
            created.setResource(resource);
            created.setCreatedAt(LocalDateTime.now());
            bookmarkRepository.save(created);
        } else {
            bookmarkRepository.delete(bookmark);
        }
        return getState(email);
    }

    @Transactional
    public Map<String, Object> enroll(String email, String pathRef) {
        User learner = requireLearner(email);
        Integer pathId = ResourceApiMapper.parseId(pathRef);
        if (!enrollmentRepository.existsByLearner_UserIdAndLearningPath_PathId(
                learner.getUserId(), pathId)) {
            enrollmentService.enroll(learner.getUserId(), pathId);
        }
        return getState(email);
    }

    @Transactional
    public Map<String, Object> unenroll(String email, String pathRef) {
        User learner = requireLearner(email);
        Integer pathId = ResourceApiMapper.parseId(pathRef);
        Enrollment enrollment = enrollmentRepository
                .findByLearner_UserIdAndLearningPath_PathId(learner.getUserId(), pathId)
                .orElseThrow(() -> new IllegalArgumentException("Enrollment not found"));
        enrollment.setStatus("WITHDRAWN");
        enrollmentRepository.save(enrollment);
        return getState(email);
    }

    @Transactional
    public Map<String, Object> startResource(String email, String resourceRef) {
        User learner = requireLearner(email);
        Integer resourceId = ResourceApiMapper.parseId(resourceRef);
        LearningResource resource = approvedResource(resourceId);
        ResourceProgress progress = findOrCreate(learner, resource);
        if (progress.getStartedAt() == null) {
            progress.setStartedAt(LocalDateTime.now());
        }
        progress.setUpdatedAt(LocalDateTime.now());
        resourceProgressRepository.save(progress);
        return getState(email);
    }

    @Transactional
    public Map<String, Object> updateProgress(
            String email, String resourceRef, double percentage) {
        if (!Double.isFinite(percentage)) {
            throw new IllegalArgumentException("Progress percentage must be a finite number");
        }
        User learner = requireLearner(email);
        Integer resourceId = ResourceApiMapper.parseId(resourceRef);
        LearningResource resource = approvedResource(resourceId);
        ResourceProgress progress = findOrCreate(learner, resource);
        int boundedPercentage = (int) Math.round(Math.max(0, Math.min(100, percentage)));
        progress.setPercentage(boundedPercentage);
        if (progress.getStartedAt() == null && boundedPercentage > 0) {
            progress.setStartedAt(LocalDateTime.now());
        }
        progress.setUpdatedAt(LocalDateTime.now());
        resourceProgressRepository.save(progress);
        return getState(email);
    }

    private ResourceProgress findOrCreate(User learner, LearningResource resource) {
        return resourceProgressRepository
                .findByLearner_UserIdAndResource_ResourceId(
                        learner.getUserId(), resource.getResourceId())
                .orElseGet(() -> {
                    ResourceProgress progress = new ResourceProgress();
                    progress.setLearner(learner);
                    progress.setResource(resource);
                    progress.setPercentage(0);
                    progress.setUpdatedAt(LocalDateTime.now());
                    return progress;
                });
    }

    private LearningResource approvedResource(Integer resourceId) {
        LearningResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new IllegalArgumentException("Resource not found"));
        if (!"APPROVED".equalsIgnoreCase(resource.getStatus())) {
            throw new IllegalArgumentException("Only approved resources are available");
        }
        return resource;
    }

    private User requireLearner(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (!"LEARNER".equals(user.getRole())) {
            throw new IllegalArgumentException("Only learners can access this endpoint");
        }
        return user;
    }

    private Map<String, Object> emptyState() {
        Map<String, Object> state = new LinkedHashMap<>();
        state.put("bookmarks", List.of());
        state.put("enrolledPathIds", List.of());
        state.put("completedResourceIds", List.of());
        state.put("inProgressResourceIds", List.of());
        state.put("recentResourceIds", List.of());
        state.put("resourceProgressMap", Map.of());
        return state;
    }
}

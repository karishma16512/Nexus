
package com.openpath.Main.services;

import com.openpath.Main.Repositories.LearningResourceRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.dto.ResourceRequest;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.models.User;

import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
public class ResourceService{

    private final LearningResourceRepository resourceRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;
    private final YouTubeApiService youTubeApiService;

    public ResourceService(
            LearningResourceRepository resourceRepository,
            UserRepository userRepository,
            ObjectMapper objectMapper,
            YouTubeApiService youTubeApiService) {
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
        this.youTubeApiService = youTubeApiService;
    }

    @Transactional
    public LearningResource submitResource(
            ResourceRequest request,
            String contributorEmail) {

        User contributor = userRepository.findByEmail(contributorEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException("Contributor not found"));

        String topic = request.getSubject() == null || request.getSubject().isBlank()
                ? request.getTopic()
                : request.getSubject();
        if (topic == null || topic.isBlank()) {
            throw new IllegalArgumentException("Subject is required");
        }
        if (request.getDurationMinutes() != null && request.getDurationMinutes() < 0) {
            throw new IllegalArgumentException("Duration must not be negative");
        }
        if (request.getDownloadSizeMb() != null
                && (!Double.isFinite(request.getDownloadSizeMb())
                || request.getDownloadSizeMb() < 0)) {
            throw new IllegalArgumentException("Download size must be a non-negative number");
        }
        validateUrl(request.getUrl());
        YouTubeApiService.VideoMetadata videoMetadata = null;
        if ("VIDEO".equalsIgnoreCase(request.getFormat())) {
            videoMetadata = youTubeApiService.getPublicVideo(request.getUrl());
        }

        LearningResource resource;
        if (request.getId() != null && !request.getId().isBlank()) {
            resource = resourceRepository.findById(
                    ResourceApiMapper.parseId(request.getId()))
                    .orElseThrow(() -> new IllegalArgumentException("Resource not found"));
            if (resource.getContributor() == null
                    || !resource.getContributor().getUserId().equals(contributor.getUserId())) {
                throw new IllegalArgumentException("You can only edit your own submissions");
            }
        } else {
            resource = new LearningResource();
            resource.setContributor(contributor);
        }

        resource.setTitle(request.getTitle());
        resource.setDescription(request.getDescription());
        resource.setTopic(topic);
        resource.setLanguage(request.getLanguage());
        resource.setLevel(request.getLevel());
        resource.setFormat(request.getFormat());
        resource.setUrl(request.getUrl());
        resource.setDurationMinutes(videoMetadata == null
                ? request.getDurationMinutes()
                : videoMetadata.durationMinutes());
        Long fileSizeBytes = videoMetadata != null
                ? null
                : request.getDownloadSizeMb() == null
                        ? null : Math.round(request.getDownloadSizeMb() * 1_048_576.0);
        resource.setFileSizeBytes(fileSizeBytes);
        resource.setLowBandwidth(videoMetadata != null
                || fileSizeBytes != null && fileSizeBytes <= 5L * 1_048_576L);
        resource.setAccessibilityJson(writeAccessibility(request));
        resource.setThumbnailUrl(videoMetadata == null
                ? null : videoMetadata.thumbnailUrl());
        resource.setSource(request.getSource());
        resource.setR2ObjectKey(request.getR2ObjectKey());
        resource.setMimeType(request.getMimeType());
        resource.setChecksumSha256(request.getChecksumSha256());
        resource.setStatus(Boolean.TRUE.equals(request.getAsDraft()) ? "DRAFT" : "SUBMITTED");

        return resourceRepository.save(resource);
    }

    @Transactional(readOnly = true)
    public LearningResource getResource(Integer resourceId) {
        return resourceRepository.findById(resourceId)
                .orElseThrow(() -> new IllegalArgumentException("Resource not found"));
    }

    @Transactional(readOnly = true)
    public List<LearningResource> getApprovedResourceList(
            String query,
            String language,
            String level,
            String format,
            String duration,
            String downloadSize,
            boolean lowBandwidthOnly,
            List<String> accessibility) {
        List<LearningResource> approved = resourceRepository.findByStatus("APPROVED");
        String normalizedQuery = normalize(query);
        boolean exactTopicMatch = !normalizedQuery.isEmpty()
                && approved.stream().anyMatch(resource ->
                normalize(resource.getTopic()).equals(normalizedQuery));

        return approved.stream()
                .filter(resource -> matchesQuery(
                        resource, normalizedQuery, exactTopicMatch))
                .filter(resource -> matchesValue(resource.getLanguage(), language))
                .filter(resource -> matchesValue(resource.getLevel(), level))
                .filter(resource -> matchesValue(resource.getFormat(), format))
                .filter(resource -> matchesDuration(resource, duration))
                .filter(resource -> matchesDownloadSize(resource, downloadSize))
                .filter(resource -> !lowBandwidthOnly
                        || Boolean.TRUE.equals(resource.getLowBandwidth()))
                .filter(resource -> matchesAccessibility(resource, accessibility))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LearningResource> getSubmissionsForContributor(String email) {
        User contributor = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Contributor not found"));
        return resourceRepository.findByContributor_UserId(contributor.getUserId());
    }

    @Transactional(readOnly = true)
    public List<LearningResource> getSubmissionsForReview() {
        return resourceRepository.findAll().stream()
                .filter(resource -> !"DRAFT".equalsIgnoreCase(resource.getStatus()))
                .toList();
    }

    private String writeAccessibility(ResourceRequest request) {
        if (request.getAccessibility() == null) {
            return "{}";
        }
        try {
            return objectMapper.writeValueAsString(request.getAccessibility());
        } catch (JacksonException exception) {
            throw new IllegalArgumentException("Invalid accessibility metadata", exception);
        }
    }

    private boolean matchesQuery(
            LearningResource resource, String query, boolean exactTopicMatch) {
        if (query.isEmpty()) {
            return true;
        }
        if (exactTopicMatch) {
            return normalize(resource.getTopic()).equals(query);
        }
        String searchable = normalize(resource.getTitle()) + " "
                + normalize(resource.getDescription()) + " "
                + normalize(resource.getTopic()) + " "
                + normalize(resource.getLanguage());
        return searchable.contains(query);
    }

    private boolean matchesValue(String actual, String requested) {
        return requested == null || requested.isBlank()
                || "ALL".equalsIgnoreCase(requested)
                || actual != null && actual.equalsIgnoreCase(requested);
    }

    private boolean matchesDuration(LearningResource resource, String requested) {
        if (requested == null || requested.isBlank() || "ALL".equalsIgnoreCase(requested)) {
            return true;
        }
        Integer minutes = resource.getDurationMinutes();
        if (minutes == null) {
            return false;
        }
        return switch (requested.toLowerCase(Locale.ROOT)) {
            case "under30" -> minutes < 30;
            case "30to60" -> minutes >= 30 && minutes <= 60;
            case "60to180" -> minutes > 60 && minutes <= 180;
            case "over180" -> minutes > 180;
            default -> throw new IllegalArgumentException("Invalid duration filter");
        };
    }

    private boolean matchesDownloadSize(
            LearningResource resource, String requested) {
        if (requested == null || requested.isBlank() || "ALL".equalsIgnoreCase(requested)) {
            return true;
        }
        if (resource.getFileSizeBytes() == null) {
            return false;
        }
        double sizeMb = resource.getFileSizeBytes() / 1_048_576.0;
        return switch (requested.toLowerCase(Locale.ROOT)) {
            case "low" -> sizeMb <= 5;
            case "medium" -> sizeMb > 5 && sizeMb <= 25;
            case "large" -> sizeMb > 25;
            default -> throw new IllegalArgumentException("Invalid download-size filter");
        };
    }

    private boolean matchesAccessibility(
            LearningResource resource, List<String> requested) {
        if (requested == null || requested.isEmpty()) {
            return true;
        }
        Set<String> supportedFlags = Set.of(
                "screenReader", "captions", "transcript", "keyboardNav", "altText");
        if (requested.stream().anyMatch(flag -> !supportedFlags.contains(flag))) {
            throw new IllegalArgumentException("Invalid accessibility filter");
        }
        Map<String, Boolean> metadata = parseAccessibility(resource.getAccessibilityJson());
        return requested.stream().allMatch(flag -> Boolean.TRUE.equals(metadata.get(flag)));
    }

    private Map<String, Boolean> parseAccessibility(String json) {
        if (json == null || json.isBlank()) {
            return Map.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (JacksonException exception) {
            throw new IllegalStateException("Stored accessibility metadata is invalid", exception);
        }
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
    }

    private void validateUrl(String url) {

        if (url == null || url.isBlank()) {
            return;
        }

        try {
            URI uri = URI.create(url);

            if (uri.getHost() == null ||
                    !("http".equalsIgnoreCase(uri.getScheme())
                    || "https".equalsIgnoreCase(uri.getScheme()))) {
                throw new IllegalArgumentException("Invalid resource URL");
            }

        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Invalid resource URL");
        }
    }

}

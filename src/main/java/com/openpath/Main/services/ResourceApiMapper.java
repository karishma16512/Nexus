package com.openpath.Main.services;

import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import com.openpath.Main.Repositories.AccessibilityReviewRepository;
import com.openpath.Main.models.AccessibilityReview;
import com.openpath.Main.models.LearningResource;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;

@Component
public class ResourceApiMapper {

    private final AccessibilityReviewRepository reviewRepository;
    private final ObjectMapper objectMapper;

    public ResourceApiMapper(
            AccessibilityReviewRepository reviewRepository,
            ObjectMapper objectMapper) {
        this.reviewRepository = reviewRepository;
        this.objectMapper = objectMapper;
    }

    public Map<String, Object> toFrontendResource(LearningResource resource) {
        AccessibilityReview review = reviewRepository
                .findFirstByResource_ResourceIdOrderByReviewedAtDesc(resource.getResourceId())
                .orElse(null);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", resourceId(resource.getResourceId()));
        result.put("title", resource.getTitle());
        result.put("description", resource.getDescription());
        result.put("url", resource.getUrl());
        result.put("language", resource.getLanguage());
        result.put("level", resource.getLevel());
        result.put("format", resource.getFormat());
        result.put("thumbnailUrl", resource.getThumbnailUrl());
        result.put("subject", resource.getTopic());
        result.put("category", resource.getTopic());
        result.put("durationMinutes", resource.getDurationMinutes());
        boolean video = "VIDEO".equalsIgnoreCase(resource.getFormat());
        result.put("downloadSizeMb", video || resource.getFileSizeBytes() == null
                ? null : resource.getFileSizeBytes() / 1_048_576.0);
        result.put("connectivity", video
                ? "Adaptive stream; data use varies by quality"
                : connectivity(resource.getFileSizeBytes()));
        result.put("lowBandwidthAvailable", video
                || Boolean.TRUE.equals(resource.getLowBandwidth()));
        result.put("contributorId", resource.getContributor() == null
                ? null : resource.getContributor().getUserId());
        result.put("contributorName", resource.getContributor() == null
                ? null : resource.getContributor().getName());
        result.put("submittedAt", resource.getCreatedAt() == null
                ? null : resource.getCreatedAt().toLocalDate().toString());
        result.put("reviewedAt", review == null || review.getReviewedAt() == null
                ? null : review.getReviewedAt().toLocalDate().toString());
        result.put("reviewerName", review == null || review.getReviewer() == null
                ? null : review.getReviewer().getName());
        result.put("feedback", review == null ? "" : review.getComments());
        result.put("status", frontendStatus(resource.getStatus()));
        result.put("accessibility", parseAccessibility(
                review != null && review.getChecklistJson() != null
                        ? review.getChecklistJson()
                        : resource.getAccessibilityJson()));
        return result;
    }

    public static Integer parseId(String id) {
        if (id == null || id.isBlank()) {
            throw new IllegalArgumentException("Resource or path id is required");
        }
        String numericId = id.startsWith("res-") || id.startsWith("path-")
                ? id.substring(id.indexOf('-') + 1)
                : id;
        try {
            return Integer.valueOf(numericId);
        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException("Invalid resource or path id: " + id);
        }
    }

    public static String resourceId(Integer id) {
        return "res-" + id;
    }

    public static String pathId(Integer id) {
        return "path-" + id;
    }

    public static String frontendStatus(String status) {
        if (status == null) {
            throw new IllegalStateException("Resource status is missing");
        }
        return switch (status.toUpperCase()) {
            case "APPROVED" -> "Approved";
            case "REJECTED" -> "Rejected";
            case "CHANGES_REQUIRED", "NEEDS_CHANGES" -> "Needs Changes";
            case "DRAFT" -> "Draft";
            case "PENDING", "SUBMITTED", "IN_REVIEW" -> "Pending";
            default -> throw new IllegalStateException(
                    "Unsupported resource status: " + status);
        };
    }

    private Map<String, Boolean> parseAccessibility(String json) {
        if (json == null || json.isBlank()) {
            return Map.of(
                    "screenReader", false,
                    "captions", false,
                    "transcript", false,
                    "keyboardNav", false,
                    "altText", false);
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (JacksonException exception) {
            throw new IllegalStateException("Stored accessibility metadata is invalid", exception);
        }
    }

    private String connectivity(Long sizeBytes) {
        if (sizeBytes == null) {
            return "Standard connection";
        }
        double sizeMb = sizeBytes / 1_048_576.0;
        if (sizeMb <= 5) {
            return "Offline-ready (Low bandwidth)";
        }
        if (sizeMb <= 25) {
            return "Standard connection";
        }
        return "Broadband recommended";
    }
}

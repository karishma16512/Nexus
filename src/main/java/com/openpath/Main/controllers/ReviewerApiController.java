package com.openpath.Main.controllers;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;
import com.openpath.Main.Repositories.AccessibilityReviewRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.dto.ReviewRequest;
import com.openpath.Main.models.AccessibilityReview;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.models.User;
import com.openpath.Main.services.ResourceApiMapper;
import com.openpath.Main.services.ResourceService;
import com.openpath.Main.services.ReviewerService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.WeekFields;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/reviewer")
@PreAuthorize("hasRole('REVIEWER')")
public class ReviewerApiController {

    private final ResourceService resourceService;
    private final ResourceApiMapper resourceApiMapper;
    private final ReviewerService reviewerService;
    private final AccessibilityReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public ReviewerApiController(
            ResourceService resourceService,
            ResourceApiMapper resourceApiMapper,
            ReviewerService reviewerService,
            AccessibilityReviewRepository reviewRepository,
            UserRepository userRepository,
            ObjectMapper objectMapper) {
        this.resourceService = resourceService;
        this.resourceApiMapper = resourceApiMapper;
        this.reviewerService = reviewerService;
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/submissions")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getSubmissions() {
        return resourceService.getSubmissionsForReview()
                .stream().map(resourceApiMapper::toFrontendResource).toList();
    }

    @GetMapping("/activity")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getActivity(Authentication authentication) {
        User reviewer = currentReviewer(authentication);
        List<AccessibilityReview> reviews =
                reviewRepository.findByReviewer_UserId(reviewer.getUserId());
        LocalDate today = LocalDate.now();
        WeekFields weekFields = WeekFields.of(Locale.getDefault());
        List<Map<String, Object>> activity = new ArrayList<>();

        for (int offset = 5; offset >= 0; offset--) {
            LocalDate start = today.with(weekFields.dayOfWeek(), 1).minusWeeks(offset);
            LocalDate end = start.plusWeeks(1);
            int reviewed = 0;
            int approved = 0;
            int rejected = 0;
            for (AccessibilityReview review : reviews) {
                LocalDateTime date = review.getReviewedAt();
                if (date != null && !date.toLocalDate().isBefore(start)
                        && date.toLocalDate().isBefore(end)) {
                    reviewed++;
                    if ("APPROVED".equalsIgnoreCase(review.getDecision())) {
                        approved++;
                    } else {
                        rejected++;
                    }
                }
            }
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("week", "W" + (6 - offset));
            row.put("reviewed", reviewed);
            row.put("approved", approved);
            row.put("rejected", rejected);
            activity.add(row);
        }
        return activity;
    }

    @PostMapping("/submissions/{resourceId}/decision")
    @Transactional
    public Map<String, Object> submitDecision(
            @PathVariable String resourceId,
            @RequestBody DecisionRequest request,
            Authentication authentication) {
        User reviewer = currentReviewer(authentication);
        ReviewRequest reviewRequest = new ReviewRequest();
        String decision = normalizeDecision(request.decision());
        reviewRequest.setDecision(decision);
        reviewRequest.setComments(request.feedback());
        String checklistJson = writeChecklist(request.verifiedChecklist());
        reviewRequest.setChecklistJson(checklistJson);

        reviewerService.reviewResource(
                ResourceApiMapper.parseId(resourceId),
                reviewer.getUserId(),
                reviewRequest,
                checklistJson);
        LearningResource updated =
                resourceService.getResource(ResourceApiMapper.parseId(resourceId));
        return resourceApiMapper.toFrontendResource(updated);
    }

    private User currentReviewer(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("Reviewer not found"));
    }

    private String normalizeDecision(String decision) {
        if (decision == null) {
            throw new IllegalArgumentException("Review decision is required");
        }
        return switch (decision.trim().toUpperCase()) {
            case "APPROVED" -> "APPROVED";
            case "REJECTED" -> "REJECTED";
            case "NEEDS CHANGES", "NEEDS_CHANGES", "CHANGES_REQUIRED" -> "CHANGES_REQUIRED";
            default -> throw new IllegalArgumentException("Invalid review decision");
        };
    }

    private String writeChecklist(Map<String, Boolean> checklist) {
        try {
            return objectMapper.writeValueAsString(checklist == null ? Map.of() : checklist);
        } catch (JacksonException exception) {
            throw new IllegalArgumentException("Invalid accessibility checklist", exception);
        }
    }

    public record DecisionRequest(
            String decision,
            String feedback,
            Map<String, Boolean> verifiedChecklist) {
    }
}

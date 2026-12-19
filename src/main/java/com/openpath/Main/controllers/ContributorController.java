package com.openpath.Main.controllers;

import com.openpath.Main.Repositories.AccessibilityReviewRepository;
import com.openpath.Main.dto.ResourceRequest;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.services.ResourceApiMapper;
import com.openpath.Main.services.ResourceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/contributor")
@PreAuthorize("hasRole('CONTRIBUTOR')")
public class ContributorController {

    private final ResourceService resourceService;
    private final ResourceApiMapper resourceApiMapper;
    private final AccessibilityReviewRepository reviewRepository;

    public ContributorController(
            ResourceService resourceService,
            ResourceApiMapper resourceApiMapper,
            AccessibilityReviewRepository reviewRepository) {
        this.resourceService = resourceService;
        this.resourceApiMapper = resourceApiMapper;
        this.reviewRepository = reviewRepository;
    }

    @GetMapping("/submissions")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getSubmissions(Authentication authentication) {
        return resourceService.getSubmissionsForContributor(authentication.getName())
                .stream().map(resourceApiMapper::toFrontendResource).toList();
    }

    @GetMapping("/activity")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getActivity(Authentication authentication) {
        List<LearningResource> resources =
                resourceService.getSubmissionsForContributor(authentication.getName());
        LocalDate currentMonth = LocalDate.now().withDayOfMonth(1);
        List<Map<String, Object>> months = new ArrayList<>();
        for (int offset = 5; offset >= 0; offset--) {
            LocalDate month = currentMonth.minusMonths(offset);
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("key", month.toString().substring(0, 7));
            entry.put("month", month.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH));
            entry.put("submitted", 0);
            entry.put("approved", 0);
            months.add(entry);
        }

        for (LearningResource resource : resources) {
            if (resource.getCreatedAt() != null
                    && !"DRAFT".equalsIgnoreCase(resource.getStatus())) {
                int index = monthIndex(months, resource.getCreatedAt().toLocalDate());
                if (index >= 0) {
                    increment(months.get(index), "submitted");
                }
            }
            reviewRepository.findFirstByResource_ResourceIdOrderByReviewedAtDesc(
                    resource.getResourceId()).ifPresent(review -> {
                if (review.getReviewedAt() != null
                        && "APPROVED".equalsIgnoreCase(review.getDecision())) {
                    int index = monthIndex(months, review.getReviewedAt().toLocalDate());
                    if (index >= 0) {
                        increment(months.get(index), "approved");
                    }
                }
            });
        }
        return months.stream().map(month -> {
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("month", month.get("month"));
            result.put("submitted", month.get("submitted"));
            result.put("approved", month.get("approved"));
            return result;
        }).toList();
    }

    @PostMapping("/resources")
    public ResponseEntity<Map<String, Object>> submitResource(
            @Valid @RequestBody ResourceRequest request,
            Authentication authentication) {
        LearningResource saved =
                resourceService.submitResource(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(resourceApiMapper.toFrontendResource(saved));
    }

    private int monthIndex(List<Map<String, Object>> months, LocalDate date) {
        String key = date.toString().substring(0, 7);
        for (int index = 0; index < months.size(); index++) {
            if (key.equals(months.get(index).get("key"))) {
                return index;
            }
        }
        return -1;
    }

    private void increment(Map<String, Object> entry, String key) {
        entry.put(key, ((Integer) entry.get(key)) + 1);
    }
}

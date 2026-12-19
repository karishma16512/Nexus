
package com.openpath.Main.controllers;

import com.openpath.Main.dto.ReviewRequest;
import com.openpath.Main.models.AccessibilityReview;
import com.openpath.Main.services.ReviewerService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/resources")
public class ReviewerController {

    private final ReviewerService reviewerService;

    public ReviewerController(ReviewerService reviewerService) {
        this.reviewerService = reviewerService;
    }

    @PatchMapping("/{id}/review")
    public ResponseEntity<AccessibilityReview> reviewResource(
            @PathVariable Integer id,
            @RequestHeader("X-User-Id") Integer reviewerId,
            @Valid @RequestBody ReviewRequest request) {

        AccessibilityReview review =
                reviewerService.reviewResource(id, reviewerId, request, null);

        return ResponseEntity.ok(review);
    }
}

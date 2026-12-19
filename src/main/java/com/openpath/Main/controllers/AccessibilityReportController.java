
package com.openpath.Main.controllers;

import com.openpath.Main.dto.AccessibilityReportResponse;
import com.openpath.Main.services.ReviewerService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
public class AccessibilityReportController {

    private final ReviewerService reviewerService;

    public AccessibilityReportController(ReviewerService reviewerService) {
        this.reviewerService = reviewerService;
    }

    @GetMapping("/accessibility")
    public ResponseEntity<AccessibilityReportResponse> getAccessibilityReport(
            @RequestHeader("X-User-Id") Integer reviewerId) {

        AccessibilityReportResponse report =
                reviewerService.getAccessibilityReport(reviewerId);

        return ResponseEntity.ok(report);
    }
}

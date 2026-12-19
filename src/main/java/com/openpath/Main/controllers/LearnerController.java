
package com.openpath.Main.controllers;

import com.openpath.Main.services.LearnerService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/learner")
@PreAuthorize("hasRole('LEARNER')")
public class LearnerController {

    private final LearnerService learnerService;

    public LearnerController(LearnerService learnerService) {
        this.learnerService = learnerService;
    }

    @GetMapping("/state")
    public ResponseEntity<?> getLearnerState(
            Authentication authentication) {
        return ResponseEntity.ok(learnerService.getState(authentication.getName()));
    }

    @PostMapping("/paths/{pathId}/enroll")
    public ResponseEntity<?> enroll(
            @PathVariable String pathId,
            Authentication authentication) {
        return ResponseEntity.ok(learnerService.enroll(authentication.getName(), pathId));
    }

    @DeleteMapping("/paths/{pathId}/enroll")
    public ResponseEntity<?> unenroll(
            @PathVariable String pathId,
            Authentication authentication) {
        return ResponseEntity.ok(learnerService.unenroll(authentication.getName(), pathId));
    }

    @PostMapping("/progress/{resourceId}/start")
    public ResponseEntity<?> startResource(
            @PathVariable String resourceId,
            Authentication authentication) {
        return ResponseEntity.ok(
                learnerService.startResource(authentication.getName(), resourceId));
    }

    @PatchMapping("/progress/{resourceId}")
    public ResponseEntity<?> updateResourceProgress(
            @PathVariable String resourceId,
            @RequestBody ProgressUpdateRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(learnerService.updateProgress(
                authentication.getName(), resourceId, request.percentage()));
    }

    public record ProgressUpdateRequest(double percentage) {}
}

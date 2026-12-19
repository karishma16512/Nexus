
package com.openpath.Main.controllers;

import com.openpath.Main.dto.ProgressRequest;
import com.openpath.Main.models.Progress;
import com.openpath.Main.services.ProgressService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/enrollments")
public class ProgressController {

    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @PatchMapping("/{id}/progress/{itemId}")
    public ResponseEntity<Progress> updateProgress(
            @PathVariable Integer id,
            @PathVariable Integer itemId,
            @RequestHeader("X-User-Id") Integer learnerId,
            @Valid @RequestBody ProgressRequest request) {

        Progress progress =
                progressService.updateProgress(
                        id, itemId, learnerId, request.getStatus());

        return ResponseEntity.ok(progress);
    }
}

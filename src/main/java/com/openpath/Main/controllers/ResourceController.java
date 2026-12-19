
package com.openpath.Main.controllers;

import com.openpath.Main.dto.ResourceRequest;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.services.ResourceApiMapper;
import com.openpath.Main.services.ResourceService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final ResourceService resourceService;
    private final ResourceApiMapper resourceApiMapper;

    public ResourceController(
            ResourceService resourceService,
            ResourceApiMapper resourceApiMapper) {
        this.resourceService = resourceService;
        this.resourceApiMapper = resourceApiMapper;
    }

    @PostMapping
    public ResponseEntity<LearningResource> submitResource(
            @Valid @RequestBody ResourceRequest request) {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String contributorEmail = authentication.getName();

        LearningResource resource =
                resourceService.submitResource(request, contributorEmail);

        return ResponseEntity.status(HttpStatus.CREATED).body(resource);
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<?> getResources(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String format,
            @RequestParam(required = false) String duration,
            @RequestParam(required = false) String downloadSize,
            @RequestParam(defaultValue = "false") boolean lowBandwidthOnly,
            @RequestParam(required = false) List<String> accessibility) {
        return ResponseEntity.ok(resourceService.getApprovedResourceList(
                        query,
                        language,
                        level,
                        format,
                        duration,
                        downloadSize,
                        lowBandwidthOnly,
                        accessibility)
                .stream().map(resourceApiMapper::toFrontendResource).toList());
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getResource(@PathVariable String id) {
        LearningResource resource =
                resourceService.getResource(ResourceApiMapper.parseId(id));
        return ResponseEntity.ok(resourceApiMapper.toFrontendResource(resource));
    }
}

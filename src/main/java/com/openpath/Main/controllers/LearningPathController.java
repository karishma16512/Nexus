
package com.openpath.Main.controllers;

import com.openpath.Main.dto.LearningPathRequest;
import com.openpath.Main.models.LearningPath;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.services.LearningPathService;
import com.openpath.Main.Repositories.PathItemRepository;
import com.openpath.Main.services.ResourceApiMapper;
import com.openpath.Main.services.SampleLearningPathService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.transaction.annotation.Transactional;

@RestController
@RequestMapping("/api/learning-paths")
public class LearningPathController {

    private final LearningPathService learningPathService;
    private final PathItemRepository pathItemRepository;
    private final ResourceApiMapper resourceApiMapper;
    private final SampleLearningPathService sampleLearningPathService;

    public LearningPathController(
            LearningPathService learningPathService,
            PathItemRepository pathItemRepository,
            ResourceApiMapper resourceApiMapper,
            SampleLearningPathService sampleLearningPathService) {

        this.learningPathService = learningPathService;
        this.pathItemRepository = pathItemRepository;
        this.resourceApiMapper = resourceApiMapper;
        this.sampleLearningPathService = sampleLearningPathService;
    }

    // CREATE LEARNING PATH - CONTRIBUTOR
    @PostMapping
    public ResponseEntity<LearningPath> createLearningPath(
            @Valid @RequestBody LearningPathRequest request,
            @RequestHeader("X-User-Id") Integer creatorId) {

        LearningPath path =
                learningPathService.createLearningPath(
                        request, creatorId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(path);
    }

    // GET ALL PUBLISHED LEARNING PATHS
    @GetMapping
    @Transactional
    public ResponseEntity<List<Map<String, Object>>> getPublishedPaths() {
        sampleLearningPathService.ensureSamplePaths();

        List<LearningPath> paths =
                learningPathService.getPublishedPaths();

        return ResponseEntity.ok(paths.stream().map(this::toFrontendPath).toList());
    }

    // GET LEARNING PATHS CREATED BY CONTRIBUTOR
    @GetMapping("/creator/{creatorId}")
    @Transactional(readOnly = true)
    public ResponseEntity<List<LearningPath>> getPathsByCreator(
            @PathVariable Integer creatorId) {

        List<LearningPath> paths =
                learningPathService.getPathsByCreator(creatorId);

        return ResponseEntity.ok(paths);
    }

    private Map<String, Object> toFrontendPath(LearningPath path) {
        List<Map<String, Object>> resources = new ArrayList<>();
        List<String> resourceIds = new ArrayList<>();
        int durationMinutes = 0;
        String level = null;
        String language = null;

        for (var item : pathItemRepository
                .findByLearningPath_PathIdOrderBySequenceNoAsc(path.getPathId())) {
            LearningResource resource = item.getResource();
            Map<String, Object> resourceData =
                    resourceApiMapper.toFrontendResource(resource);
            resources.add(resourceData);
            resourceIds.add((String) resourceData.get("id"));
            if (resource.getDurationMinutes() != null) {
                durationMinutes += resource.getDurationMinutes();
            }
            if (level == null) {
                level = resource.getLevel();
                language = resource.getLanguage();
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", ResourceApiMapper.pathId(path.getPathId()));
        result.put("title", path.getTitle());
        result.put("description", path.getDescription());
        result.put("status", path.getStatus());
        result.put("level", level);
        result.put("language", language);
        result.put("estimatedHours", Math.ceil(durationMinutes / 60.0));
        result.put("resourceIds", resourceIds);
        result.put("resources", resources);
        return result;
    }

    // PUBLISH LEARNING PATH
    @PatchMapping("/{pathId}/publish")
    public ResponseEntity<LearningPath> publishLearningPath(
            @PathVariable Integer pathId) {

        LearningPath path =
                learningPathService.publishLearningPath(pathId);

        return ResponseEntity.ok(path);
    }
    
}

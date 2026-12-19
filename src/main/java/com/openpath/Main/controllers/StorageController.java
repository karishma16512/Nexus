
package com.openpath.Main.controllers;

import com.openpath.Main.models.StorageUsage;
import com.openpath.Main.services.StorageUsageService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/storage")
public class StorageController {

    private final StorageUsageService storageService;

    public StorageController(StorageUsageService storageService) {
        this.storageService = storageService;
    }

    @PostMapping
    public ResponseEntity<StorageUsage> createUsage(
            @RequestParam Integer userId) {

        StorageUsage usage = storageService.createUsage(userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(usage);
    }

    @PutMapping("/{userId}")
    public ResponseEntity<StorageUsage> updateUsage(
            @PathVariable Integer userId,
            @RequestParam Integer totalFiles,
            @RequestParam Long totalSizeBytes) {

        StorageUsage usage = storageService.updateUsage(
                userId, totalFiles, totalSizeBytes);

        return ResponseEntity.ok(usage);
    }

    @GetMapping("/{userId}")
    public ResponseEntity<List<StorageUsage>> getUsage(
            @PathVariable Integer userId) {

        return ResponseEntity.ok(
                storageService.getUsageByUser(userId));
    }
}

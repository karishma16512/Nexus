
package com.openpath.Main.controllers;

import com.openpath.Main.models.SyncEvent;
import com.openpath.Main.services.SyncEventService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sync-events")
public class SyncController {

    private final SyncEventService syncService;

    public SyncController(SyncEventService syncService) {
        this.syncService = syncService;
    }

    @PostMapping
    public ResponseEntity<SyncEvent> createSyncEvent(
            @RequestParam Integer userId,
            @RequestParam String eventUuid,
            @RequestParam String eventType,
            @RequestBody String payload) {

        SyncEvent event = syncService.createSyncEvent(
                userId, eventUuid, eventType, payload);

        return ResponseEntity.status(HttpStatus.CREATED).body(event);
    }

    @PatchMapping("/{syncId}/status")
    public ResponseEntity<SyncEvent> updateStatus(
            @PathVariable Long syncId,
            @RequestParam String status) {

        return ResponseEntity.ok(
                syncService.updateSyncStatus(syncId, status));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SyncEvent>> getByUser(
            @PathVariable Integer userId) {

        return ResponseEntity.ok(
                syncService.getEventsByUser(userId));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<SyncEvent>> getByStatus(
            @PathVariable String status) {

        return ResponseEntity.ok(
                syncService.getEventsByStatus(status));
    }
}


package com.openpath.Main.controllers;

import com.openpath.Main.models.AIChatSession;
import com.openpath.Main.services.AIChatSessionService;

import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai/sessions")
public class AIChatSessionController {

    private final AIChatSessionService sessionService;

    public AIChatSessionController(AIChatSessionService sessionService) {
        this.sessionService = sessionService;
    }

    @PostMapping
    public ResponseEntity<AIChatSession> createSession(
            @RequestHeader("X-User-Id") Integer userId,
            @RequestParam String title) {

        AIChatSession session =
                sessionService.createSession(userId, title);

        return ResponseEntity.status(HttpStatus.CREATED).body(session);
    }

    @GetMapping
    public ResponseEntity<List<AIChatSession>> getSessions(
            @RequestHeader("X-User-Id") Integer userId) {

        return ResponseEntity.ok(
                sessionService.getSessionsByUser(userId));
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<@Nullable Object> getSession(
            @PathVariable Long sessionId) {

        return ResponseEntity.ok(
                sessionService.getSessionById(sessionId));
    }

    @DeleteMapping("/{sessionId}")
    public ResponseEntity<Void> deleteSession(
            @PathVariable Long sessionId) {

        sessionService.deleteSession(sessionId);

        return ResponseEntity.noContent().build();
    }
}

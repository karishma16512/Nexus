
package com.openpath.Main.controllers;

import com.openpath.Main.models.AIChatMessage;
import com.openpath.Main.services.AIChatMessageService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai/messages")
public class AIChatMessageController {

    private final AIChatMessageService messageService;

    public AIChatMessageController(AIChatMessageService messageService) {
        this.messageService = messageService;
    }

    @PostMapping
    public ResponseEntity<AIChatMessage> addMessage(
            @RequestParam Long sessionId,
            @RequestParam String role,
            @RequestBody String messageText) {

        AIChatMessage message =
                messageService.addMessage(sessionId, role, messageText);

        return ResponseEntity.status(HttpStatus.CREATED).body(message);
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<List<AIChatMessage>> getMessages(
            @PathVariable Long sessionId) {

        return ResponseEntity.ok(
                messageService.getMessagesBySession(sessionId));
    }

    @GetMapping("/role/{role}")
    public ResponseEntity<List<AIChatMessage>> getMessagesByRole(
            @PathVariable String role) {

        return ResponseEntity.ok(
                messageService.getMessagesByRole(role));
    }
}

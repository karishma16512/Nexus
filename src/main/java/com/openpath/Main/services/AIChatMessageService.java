
package com.openpath.Main.services;

import com.openpath.Main.Repositories.AIChatMessageRepository;
import com.openpath.Main.Repositories.AIChatSessionRepository;
import com.openpath.Main.models.AIChatMessage;
import com.openpath.Main.models.AIChatSession;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AIChatMessageService
        extends BaseService<AIChatMessage, Long> {

    private final AIChatMessageRepository messageRepository;
    private final AIChatSessionRepository sessionRepository;

    public AIChatMessageService(
            AIChatMessageRepository messageRepository,
            AIChatSessionRepository sessionRepository) {

        super(messageRepository);
        this.messageRepository = messageRepository;
        this.sessionRepository = sessionRepository;
    }

    @Transactional
    public AIChatMessage addMessage(
            Long sessionId,
            String role,
            String messageText) {

        AIChatSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Chat session not found"));

        AIChatMessage message = new AIChatMessage();

        message.setSession(session);
        message.setRole(role);
        message.setMessageText(messageText);
        message.setCreatedAt(LocalDateTime.now());

        return messageRepository.save(message);
    }

    @Transactional(readOnly = true)
    public List<AIChatMessage> getMessagesBySession(Long sessionId) {
        return messageRepository
                .findBySession_SessionIdOrderByCreatedAtAsc(sessionId);
    }

    @Transactional(readOnly = true)
    public List<AIChatMessage> getMessagesByRole(String role) {
        return messageRepository.findByRole(role);
    }
}

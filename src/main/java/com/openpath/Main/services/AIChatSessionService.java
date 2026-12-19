
package com.openpath.Main.services;

import com.openpath.Main.Repositories.AIChatSessionRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.models.AIChatSession;
import com.openpath.Main.models.User;

import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AIChatSessionService
        extends BaseService<AIChatSession, Long> {

    private final AIChatSessionRepository sessionRepository;
    private final UserRepository userRepository;

    public AIChatSessionService(
            AIChatSessionRepository sessionRepository,
            UserRepository userRepository) {

        super(sessionRepository);
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public AIChatSession createSession(Integer userId, String title) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        AIChatSession session = new AIChatSession();

        session.setUser(user);
        session.setTitle(title);
        session.setCreatedAt(LocalDateTime.now());

        return sessionRepository.save(session);
    }

    @Transactional(readOnly = true)
    public List<AIChatSession> getSessionsByUser(Integer userId) {
        return sessionRepository.findByUser_UserId(userId);
    }

	public void deleteSession(Long sessionId) {
		// TODO Auto-generated method stub
		
	}

	public @Nullable Object getSessionById(Long sessionId) {
		// TODO Auto-generated method stub
		return null;
	}
}

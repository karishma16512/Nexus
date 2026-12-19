
package com.openpath.Main.Repositories;

import com.openpath.Main.models.AIChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AIChatMessageRepository extends JpaRepository<AIChatMessage, Long> {

    List<AIChatMessage> findBySession_SessionIdOrderByCreatedAtAsc(Long sessionId);

    List<AIChatMessage> findByRole(String role);
}

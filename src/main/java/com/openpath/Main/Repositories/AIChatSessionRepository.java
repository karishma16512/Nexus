
package com.openpath.Main.Repositories;

import com.openpath.Main.models.AIChatSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AIChatSessionRepository extends JpaRepository<AIChatSession, Long> {

    List<AIChatSession> findByUser_UserId(Integer userId);
}

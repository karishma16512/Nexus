
package com.openpath.Main.Repositories;

import com.openpath.Main.models.LearningPath;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface LearningPathRepository extends JpaRepository<LearningPath, Integer> {

    List<LearningPath> findByCreator_UserId(Integer userId);

    List<LearningPath> findByStatus(String status);

    List<LearningPath> findByTitleContainingIgnoreCase(String title);

    Optional<LearningPath> findFirstByTitleIgnoreCase(String title);
}

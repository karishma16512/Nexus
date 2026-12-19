
package com.openpath.Main.Repositories;

import com.openpath.Main.models.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Integer> {

    List<Enrollment> findByLearner_UserId(Integer userId);

    List<Enrollment> findByLearningPath_PathId(Integer pathId);

    List<Enrollment> findByStatus(String status);

    Optional<Enrollment> findByLearner_UserIdAndLearningPath_PathId(
            Integer userId, Integer pathId);

    boolean existsByLearner_UserIdAndLearningPath_PathId(
            Integer userId, Integer pathId);
}

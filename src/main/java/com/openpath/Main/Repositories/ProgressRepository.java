
package com.openpath.Main.Repositories;

import com.openpath.Main.models.Progress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProgressRepository extends JpaRepository<Progress, Integer> {

    List<Progress> findByEnrollment_EnrollmentId(Integer enrollmentId);

    List<Progress> findByPathItem_ItemId(Integer itemId);

    List<Progress> findByStatus(String status);

    Optional<Progress> findByEnrollment_EnrollmentIdAndPathItem_ItemId(
            Integer enrollmentId, Integer itemId);
}


package com.openpath.Main.Repositories;

import com.openpath.Main.models.AccessibilityReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AccessibilityReviewRepository extends JpaRepository<AccessibilityReview, Integer> {

    List<AccessibilityReview> findByResource_ResourceId(Integer resourceId);

    List<AccessibilityReview> findByReviewer_UserId(Integer userId);

    List<AccessibilityReview> findByDecision(String decision);

    Optional<AccessibilityReview> findFirstByResource_ResourceIdOrderByReviewedAtDesc(
            Integer resourceId);
}

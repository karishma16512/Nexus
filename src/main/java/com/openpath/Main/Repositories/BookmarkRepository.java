
package com.openpath.Main.Repositories;

import com.openpath.Main.models.Bookmark;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookmarkRepository extends JpaRepository<Bookmark, Integer> {

    List<Bookmark> findByLearner_UserId(Integer userId);

    List<Bookmark> findByResource_ResourceId(Integer resourceId);

    Optional<Bookmark> findByLearner_UserIdAndResource_ResourceId(
            Integer userId, Integer resourceId);

    boolean existsByLearner_UserIdAndResource_ResourceId(
            Integer userId, Integer resourceId);
}

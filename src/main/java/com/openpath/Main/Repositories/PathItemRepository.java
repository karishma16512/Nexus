
package com.openpath.Main.Repositories;

import com.openpath.Main.models.PathItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PathItemRepository extends JpaRepository<PathItem, Integer> {

    List<PathItem> findByLearningPath_PathIdOrderBySequenceNoAsc(Integer pathId);

    List<PathItem> findByResource_ResourceId(Integer resourceId);

    List<PathItem> findByPrerequisiteItem_ItemId(Integer itemId);
}

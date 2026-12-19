
package com.openpath.Main.Repositories;

import com.openpath.Main.models.SyncEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SyncEventRepository extends JpaRepository<SyncEvent, Long> {

    List<SyncEvent> findByUser_UserId(Integer userId);

    List<SyncEvent> findBySyncStatus(String syncStatus);

    List<SyncEvent> findByEventUuid(String eventUuid);

    List<SyncEvent> findByEventType(String eventType);
}

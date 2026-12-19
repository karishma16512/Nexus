
package com.openpath.Main.services;

import com.openpath.Main.Repositories.SyncEventRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.models.SyncEvent;
import com.openpath.Main.models.User;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SyncEventService
        extends BaseService<SyncEvent, Long> {

    private final SyncEventRepository syncRepository;
    private final UserRepository userRepository;

    public SyncEventService(
            SyncEventRepository syncRepository,
            UserRepository userRepository) {

        super(syncRepository);
        this.syncRepository = syncRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SyncEvent createSyncEvent(
            Integer userId,
            String eventUuid,
            String eventType,
            String payload) {

        if (!syncRepository.findByEventUuid(eventUuid).isEmpty()) {
            throw new IllegalArgumentException("Duplicate event UUID");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        SyncEvent event = new SyncEvent();

        event.setUser(user);
        event.setEventUuid(eventUuid);
        event.setEventType(eventType);
        event.setPayload(payload);
        event.setSyncStatus("PENDING");
        event.setSyncedAt(LocalDateTime.now());

        return syncRepository.save(event);
    }

    @Transactional
    public SyncEvent updateSyncStatus(Long syncId, String status) {

        SyncEvent event = syncRepository.findById(syncId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Sync event not found"));

        event.setSyncStatus(status);

        return syncRepository.save(event);
    }

    @Transactional(readOnly = true)
    public List<SyncEvent> getEventsByUser(Integer userId) {
        return syncRepository.findByUser_UserId(userId);
    }

    @Transactional(readOnly = true)
    public List<SyncEvent> getEventsByStatus(String status) {
        return syncRepository.findBySyncStatus(status);
    }

    @Transactional(readOnly = true)
    public List<SyncEvent> getEventsByUuid(String eventUuid) {
        return syncRepository.findByEventUuid(eventUuid);
    }
}

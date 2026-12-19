
package com.openpath.Main.services;

import com.openpath.Main.Repositories.StorageUsageRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.models.StorageUsage;
import com.openpath.Main.models.User;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StorageUsageService
        extends BaseService<StorageUsage, Long> {

    private final StorageUsageRepository storageRepository;
    private final UserRepository userRepository;

    public StorageUsageService(
            StorageUsageRepository storageRepository,
            UserRepository userRepository) {

        super(storageRepository);
        this.storageRepository = storageRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public StorageUsage createUsage(Integer userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        List<StorageUsage> records =
                storageRepository.findByUser_UserId(userId);

        if (!records.isEmpty()) {
            throw new IllegalArgumentException(
                    "Storage usage record already exists");
        }

        StorageUsage usage = new StorageUsage();

        usage.setUser(user);
        usage.setTotalFiles(0);
        usage.setTotalSizeBytes(0L);

        return storageRepository.save(usage);
    }

    @Transactional
    public StorageUsage updateUsage(
            Integer userId,
            Integer totalFiles,
            Long totalSizeBytes) {

        if (totalFiles == null || totalFiles < 0
                || totalSizeBytes == null || totalSizeBytes < 0) {
            throw new IllegalArgumentException(
                    "Storage values cannot be negative");
        }

        List<StorageUsage> records =
                storageRepository.findByUser_UserId(userId);

        StorageUsage usage;

        if (records.isEmpty()) {
            User user = userRepository.findById(userId)
                    .orElseThrow(() ->
                            new IllegalArgumentException("User not found"));

            usage = new StorageUsage();
            usage.setUser(user);
        } else {
            usage = records.get(0);
        }

        usage.setTotalFiles(totalFiles);
        usage.setTotalSizeBytes(totalSizeBytes);

        return storageRepository.save(usage);
    }

    @Transactional(readOnly = true)
    public List<StorageUsage> getUsageByUser(Integer userId) {
        return storageRepository.findByUser_UserId(userId);
    }
}

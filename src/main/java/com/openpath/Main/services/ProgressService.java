
package com.openpath.Main.services;

import com.openpath.Main.Repositories.EnrollmentRepository;
import com.openpath.Main.Repositories.PathItemRepository;
import com.openpath.Main.Repositories.ProgressRepository;
import com.openpath.Main.models.Enrollment;
import com.openpath.Main.models.PathItem;
import com.openpath.Main.models.Progress;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ProgressService
        extends BaseService<Progress, Integer> {

    private final ProgressRepository progressRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final PathItemRepository itemRepository;

    public ProgressService(
            ProgressRepository progressRepository,
            EnrollmentRepository enrollmentRepository,
            PathItemRepository itemRepository) {

        super(progressRepository);
        this.progressRepository = progressRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.itemRepository = itemRepository;
    }

    @Transactional
    public Progress updateProgress(
            Integer enrollmentId,
            Integer itemId,
            Integer learnerId,
            String status) {

        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Enrollment not found"));

        if (!enrollment.getLearner().getUserId().equals(learnerId)) {
            throw new IllegalArgumentException(
                    "You cannot update another learner's progress");
        }

        if (!"ACTIVE".equalsIgnoreCase(enrollment.getStatus())) {
            throw new IllegalArgumentException("Enrollment is not active");
        }

        PathItem item = itemRepository.findById(itemId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Path item not found"));

        if (!item.getLearningPath().getPathId()
                .equals(enrollment.getLearningPath().getPathId())) {
            throw new IllegalArgumentException(
                    "Item does not belong to this learning path");
        }

        if (!List.of("NOT_STARTED", "IN_PROGRESS", "COMPLETED")
                .contains(status.toUpperCase())) {
            throw new IllegalArgumentException("Invalid progress status");
        }

        if ("COMPLETED".equalsIgnoreCase(status)
                && item.getPrerequisiteItem() != null) {

            Integer prerequisiteId =
                    item.getPrerequisiteItem().getItemId();

            Progress prerequisiteProgress = progressRepository
                    .findByEnrollment_EnrollmentIdAndPathItem_ItemId(
                            enrollmentId, prerequisiteId)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Complete prerequisite first"));

            if (!"COMPLETED".equalsIgnoreCase(
                    prerequisiteProgress.getStatus())) {
                throw new IllegalArgumentException(
                        "Complete prerequisite first");
            }
        }

        Progress progress = progressRepository
                .findByEnrollment_EnrollmentIdAndPathItem_ItemId(
                        enrollmentId, itemId)
                .orElseGet(Progress::new);

        progress.setEnrollment(enrollment);
        progress.setPathItem(item);
        progress.setStatus(status.toUpperCase());

        if ("COMPLETED".equalsIgnoreCase(status)) {
            progress.setCompletedAt(LocalDateTime.now());
        } else {
            progress.setCompletedAt(null);
        }

        return progressRepository.save(progress);
    }

    @Transactional(readOnly = true)
    public List<Progress> getProgressByEnrollment(Integer enrollmentId) {
        return progressRepository.findByEnrollment_EnrollmentId(enrollmentId);
    }
}

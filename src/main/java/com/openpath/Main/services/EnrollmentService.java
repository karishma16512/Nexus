
package com.openpath.Main.services;

import com.openpath.Main.Repositories.EnrollmentRepository;
import com.openpath.Main.Repositories.LearningPathRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.models.Enrollment;
import com.openpath.Main.models.LearningPath;
import com.openpath.Main.models.User;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class EnrollmentService
        extends BaseService<Enrollment, Integer> {

    private final EnrollmentRepository enrollmentRepository;
    private final LearningPathRepository pathRepository;
    private final UserRepository userRepository;

    public EnrollmentService(
            EnrollmentRepository enrollmentRepository,
            LearningPathRepository pathRepository,
            UserRepository userRepository) {

        super(enrollmentRepository);
        this.enrollmentRepository = enrollmentRepository;
        this.pathRepository = pathRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Enrollment enroll(Integer learnerId, Integer pathId) {

        User learner = userRepository.findById(learnerId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Learner not found"));

        LearningPath path = pathRepository.findById(pathId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Learning path not found"));

        if (!"PUBLISHED".equalsIgnoreCase(path.getStatus())) {
            throw new IllegalArgumentException(
                    "Cannot enroll in an unpublished path");
        }

        if (enrollmentRepository
                .existsByLearner_UserIdAndLearningPath_PathId(
                        learnerId, pathId)) {
            throw new IllegalArgumentException(
                    "Already enrolled in this path");
        }

        Enrollment enrollment = new Enrollment();

        enrollment.setLearningPath(path);
        enrollment.setLearner(learner);
        enrollment.setEnrolledAt(LocalDateTime.now());
        enrollment.setStatus("ACTIVE");

        return enrollmentRepository.save(enrollment);
    }

    @Transactional(readOnly = true)
    public List<Enrollment> getByLearner(Integer learnerId) {
        return enrollmentRepository.findByLearner_UserId(learnerId);
    }

    @Transactional(readOnly = true)
    public List<Enrollment> getByPath(Integer pathId) {
        return enrollmentRepository.findByLearningPath_PathId(pathId);
    }

    @Transactional
    public Enrollment updateStatus(Integer enrollmentId, String status) {

        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Enrollment not found"));

        enrollment.setStatus(status);

        return enrollmentRepository.save(enrollment);
    }
}

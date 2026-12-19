
package com.openpath.Main.services;

import com.openpath.Main.Repositories.AccessibilityReviewRepository;
import com.openpath.Main.Repositories.LearningResourceRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.dto.AccessibilityReportResponse;
import com.openpath.Main.dto.ReviewRequest;
import com.openpath.Main.models.AccessibilityReview;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.models.User;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReviewerService
        extends BaseService<AccessibilityReview, Integer> {

    private final AccessibilityReviewRepository reviewRepository;
    private final LearningResourceRepository resourceRepository;
    private final UserRepository userRepository;

    public ReviewerService(
            AccessibilityReviewRepository reviewRepository,
            LearningResourceRepository resourceRepository,
            UserRepository userRepository) {

        super(reviewRepository);
        this.reviewRepository = reviewRepository;
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public AccessibilityReview reviewResource(
            Integer resourceId,
            Integer reviewerId,
            ReviewRequest request,
            String checklistJson) {

        LearningResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Resource not found"));

        User reviewer = userRepository.findById(reviewerId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Reviewer not found"));

        String decision = request.getDecision()
                .trim()
                .toUpperCase()
                .replace(' ', '_');
        if ("NEEDS_CHANGES".equals(decision)) {
            decision = "CHANGES_REQUIRED";
        }

        if (!"APPROVED".equalsIgnoreCase(decision)
                && !"CHANGES_REQUIRED".equalsIgnoreCase(decision)
                && !"REJECTED".equalsIgnoreCase(decision)) {
            throw new IllegalArgumentException("Invalid review decision");
        }

        AccessibilityReview review = new AccessibilityReview();

        review.setResource(resource);
        review.setReviewer(reviewer);
        review.setChecklistJson(checklistJson);
        review.setDecision(decision.toUpperCase());
        review.setComments(request.getComments());
        review.setReviewedAt(LocalDateTime.now());

        resource.setStatus(decision);
        resource.setAccessibilityJson(checklistJson);

        resourceRepository.save(resource);

        return reviewRepository.save(review);
    }

    @Transactional(readOnly = true)
    public List<AccessibilityReview> getReviewsByResource(
            Integer resourceId) {
        return reviewRepository.findByResource_ResourceId(resourceId);
    }

    @Transactional(readOnly = true)
    public List<AccessibilityReview> getReviewsByReviewer(
            Integer reviewerId) {
        return reviewRepository.findByReviewer_UserId(reviewerId);
    }

    @Transactional(readOnly = true)
    public List<AccessibilityReview> getReviewsByDecision(
            String decision) {
        return reviewRepository.findByDecision(decision);
    }

	public AccessibilityReportResponse getAccessibilityReport(Integer reviewerId) {
		// TODO Auto-generated method stub
		return null;
	}
}

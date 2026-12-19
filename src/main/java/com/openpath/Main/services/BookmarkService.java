
package com.openpath.Main.services;

import com.openpath.Main.Repositories.BookmarkRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.Repositories.LearningResourceRepository;
import com.openpath.Main.models.Bookmark;
import com.openpath.Main.models.User;
import com.openpath.Main.models.LearningResource;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookmarkService {

    private final BookmarkRepository bookmarkRepository;
    private final UserRepository userRepository;
    private final LearningResourceRepository resourceRepository;

    public BookmarkService(
            BookmarkRepository bookmarkRepository,
            UserRepository userRepository,
            LearningResourceRepository resourceRepository) {

        this.bookmarkRepository = bookmarkRepository;
        this.userRepository = userRepository;
        this.resourceRepository = resourceRepository;
    }

    @Transactional
    public Bookmark addBookmark(String email, Integer resourceId) {

        User learner = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (!"LEARNER".equals(learner.getRole())) {
            throw new IllegalArgumentException(
                    "Only learners can bookmark resources");
        }

        LearningResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Resource not found"));

        if (!"APPROVED".equalsIgnoreCase(resource.getStatus())) {
            throw new IllegalArgumentException(
                    "Only approved resources can be bookmarked");
        }

        boolean exists =
                bookmarkRepository.existsByLearner_UserIdAndResource_ResourceId(
                        learner.getUserId(), resourceId);

        if (exists) {
            throw new IllegalArgumentException(
                    "Resource is already bookmarked");
        }

        Bookmark bookmark = new Bookmark();
        bookmark.setLearner(learner);
        bookmark.setResource(resource);
        bookmark.setCreatedAt(LocalDateTime.now());

        return bookmarkRepository.save(bookmark);
    }

    @Transactional
    public void removeBookmark(String email, Integer resourceId) {

        User learner = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        Bookmark bookmark = bookmarkRepository
                .findByLearner_UserIdAndResource_ResourceId(
                        learner.getUserId(), resourceId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Bookmark not found"));

        bookmarkRepository.delete(bookmark);
    }

    @Transactional(readOnly = true)
    public List<Integer> getBookmarkedResourceIds(String email) {

        User learner = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        return bookmarkRepository.findByLearner_UserId(
                        learner.getUserId())
                .stream()
                .map(bookmark -> bookmark.getResource().getResourceId())
                .toList();
    }
}

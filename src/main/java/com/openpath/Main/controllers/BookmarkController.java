package com.openpath.Main.controllers;

import com.openpath.Main.services.BookmarkService;
import com.openpath.Main.services.LearnerService;
import com.openpath.Main.services.ResourceApiMapper;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/learner/bookmarks")
public class BookmarkController {

    private final BookmarkService bookmarkService;
    private final LearnerService learnerService;

    public BookmarkController(
            BookmarkService bookmarkService,
            LearnerService learnerService) {
        this.bookmarkService = bookmarkService;
        this.learnerService = learnerService;
    }

    @PostMapping("/{resourceId}")
    public ResponseEntity<?> addBookmark(
            @PathVariable String resourceId,
            Authentication authentication) {
        return ResponseEntity.ok(
                learnerService.toggleBookmark(
                        authentication.getName(), resourceId));
    }

    @DeleteMapping("/{resourceId}")
    public ResponseEntity<?> removeBookmark(
            @PathVariable String resourceId,
            Authentication authentication) {

        bookmarkService.removeBookmark(
                authentication.getName(), ResourceApiMapper.parseId(resourceId));

        return ResponseEntity.ok(
                Map.of("message", "Bookmark removed successfully"));
    }
}
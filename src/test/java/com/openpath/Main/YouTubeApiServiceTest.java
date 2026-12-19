package com.openpath.Main;

import com.openpath.Main.services.YouTubeApiService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class YouTubeApiServiceTest {

    @Test
    void extractsIdsFromSupportedYoutubeLinks() {
        assertEquals("RRubcjpTkks", YouTubeApiService.extractVideoId(
                "https://www.youtube.com/watch?v=RRubcjpTkks"));
        assertEquals("RRubcjpTkks", YouTubeApiService.extractVideoId(
                "https://youtu.be/RRubcjpTkks"));
        assertEquals("RRubcjpTkks", YouTubeApiService.extractVideoId(
                "https://youtube.com/embed/RRubcjpTkks"));
    }

    @Test
    void rejectsNonYoutubeLinks() {
        assertThrows(IllegalArgumentException.class,
                () -> YouTubeApiService.extractVideoId("https://example.com/video"));
    }
}

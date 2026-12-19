package com.openpath.Main;

import com.openpath.Main.Repositories.LearningResourceRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.services.ResourceService;
import com.openpath.Main.services.YouTubeApiService;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ResourceCatalogFilterTest {

    @Test
    void appliesSearchFormatDurationAndAccessibilityFilters() throws Exception {
        LearningResource video = resource(
                "Python lesson", "Python", "Video", 20, false,
                "{\"captions\":true}");
        LearningResource longVideo = resource(
                "Python full course", "Python", "Video", 90, false,
                "{\"captions\":true}");
        LearningResource webpage = resource(
                "Python docs", "Python", "Website", 30, true,
                "{\"captions\":false}");

        LearningResourceRepository resources = mock(LearningResourceRepository.class);
        when(resources.findByStatus("APPROVED"))
                .thenReturn(List.of(video, longVideo, webpage));
        ResourceService service = new ResourceService(
                resources,
                mock(UserRepository.class),
                JsonMapper.builder().build(),
                mock(YouTubeApiService.class));

        List<LearningResource> matches = service.getApprovedResourceList(
                "python",
                "English",
                "Beginner",
                "Video",
                "under30",
                "All",
                false,
                List.of("captions"));

        assertEquals(List.of(video), matches);
    }

    private LearningResource resource(
            String title,
            String topic,
            String format,
            int duration,
            boolean lowBandwidth,
            String accessibilityJson) {
        LearningResource resource = new LearningResource();
        resource.setTitle(title);
        resource.setDescription("Learning resource");
        resource.setTopic(topic);
        resource.setLanguage("English");
        resource.setLevel("Beginner");
        resource.setFormat(format);
        resource.setDurationMinutes(duration);
        resource.setLowBandwidth(lowBandwidth);
        resource.setAccessibilityJson(accessibilityJson);
        return resource;
    }
}

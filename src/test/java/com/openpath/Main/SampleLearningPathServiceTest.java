package com.openpath.Main;

import com.openpath.Main.Repositories.LearningPathRepository;
import com.openpath.Main.Repositories.LearningResourceRepository;
import com.openpath.Main.Repositories.PathItemRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.models.LearningPath;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.models.PathItem;
import com.openpath.Main.models.User;
import com.openpath.Main.services.SampleLearningPathService;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentCaptor.forClass;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SampleLearningPathServiceTest {

    @Test
    void createsFiveSamplePathsWithFifteenOrderedResources() {
        User contentOwner = new User();
        contentOwner.setUserId(1);
        contentOwner.setRole("ADMIN");
        contentOwner.setAccountStatus("ACTIVE");

        UserRepository users = mock(UserRepository.class);
        LearningPathRepository paths = mock(LearningPathRepository.class);
        LearningResourceRepository resources = mock(LearningResourceRepository.class);
        PathItemRepository items = mock(PathItemRepository.class);
        when(users.findAll()).thenReturn(List.of(contentOwner));
        when(paths.findFirstByTitleIgnoreCase(org.mockito.ArgumentMatchers.anyString()))
                .thenReturn(Optional.empty());
        when(resources.findFirstByTitleIgnoreCase(org.mockito.ArgumentMatchers.anyString()))
                .thenReturn(Optional.empty());
        when(items.findByLearningPath_PathIdOrderBySequenceNoAsc(
                org.mockito.ArgumentMatchers.anyInt())).thenReturn(List.of());

        AtomicInteger pathId = new AtomicInteger();
        when(paths.save(any(LearningPath.class))).thenAnswer(invocation -> {
            LearningPath path = invocation.getArgument(0);
            path.setPathId(pathId.incrementAndGet());
            return path;
        });
        AtomicInteger resourceId = new AtomicInteger();
        when(resources.save(any(LearningResource.class))).thenAnswer(invocation -> {
            LearningResource resource = invocation.getArgument(0);
            resource.setResourceId(resourceId.incrementAndGet());
            return resource;
        });

        SampleLearningPathService service = new SampleLearningPathService(
                users, paths, resources, items, JsonMapper.builder().build());
        service.ensureSamplePaths();

        verify(paths, times(5)).save(any(LearningPath.class));
        var savedResources = forClass(LearningResource.class);
        verify(resources, times(15)).save(savedResources.capture());
        verify(items, times(15)).save(any(PathItem.class));
        assertTrue(savedResources.getAllValues().stream()
                .filter(resource -> "Video".equalsIgnoreCase(resource.getFormat()))
                .allMatch(resource -> Boolean.TRUE.equals(resource.getLowBandwidth())
                        && resource.getFileSizeBytes() == null));
    }
}

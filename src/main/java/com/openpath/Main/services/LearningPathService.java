
package com.openpath.Main.services;

import com.openpath.Main.Repositories.LearningPathRepository;
import com.openpath.Main.Repositories.LearningResourceRepository;
import com.openpath.Main.Repositories.PathItemRepository;
import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.dto.LearningPathRequest;
import com.openpath.Main.models.LearningPath;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.models.PathItem;
import com.openpath.Main.models.User;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LearningPathService
        extends BaseService<LearningPath, Integer> {

    private final LearningPathRepository pathRepository;
    private final UserRepository userRepository;
    private final LearningResourceRepository resourceRepository;
    private final PathItemRepository itemRepository;

    public LearningPathService(
            LearningPathRepository pathRepository,
            UserRepository userRepository,
            LearningResourceRepository resourceRepository,
            PathItemRepository itemRepository) {

        super(pathRepository);
        this.pathRepository = pathRepository;
        this.userRepository = userRepository;
        this.resourceRepository = resourceRepository;
        this.itemRepository = itemRepository;
    }

    @Transactional
    public LearningPath createLearningPath(
            LearningPathRequest request,
            Integer creatorId) {

        User creator = userRepository.findById(creatorId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Creator not found"));

        LearningPath path = new LearningPath();

        path.setCreator(creator);
        path.setTitle(request.getTitle());
        path.setDescription(request.getDescription());
        path.setStatus("DRAFT");

        LearningPath savedPath = pathRepository.save(path);

        List<Integer> resourceIds = request.getResourceIds();

        if (resourceIds != null) {
            int sequence = 1;

            for (Integer resourceId : resourceIds) {

                LearningResource resource =
                        resourceRepository.findById(resourceId)
                                .orElseThrow(() ->
                                        new IllegalArgumentException(
                                                "Resource not found: " + resourceId));

                if (!"APPROVED".equalsIgnoreCase(resource.getStatus())) {
                    throw new IllegalArgumentException(
                            "Only approved resources can be added to a path");
                }

                PathItem item = new PathItem();

                item.setLearningPath(savedPath);
                item.setResource(resource);
                item.setSequenceNo(sequence++);

                itemRepository.save(item);
            }
        }

        return savedPath;
    }

    @Transactional
    public LearningPath publishLearningPath(Integer pathId) {

        LearningPath path = pathRepository.findById(pathId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Learning path not found"));

        if (itemRepository
                .findByLearningPath_PathIdOrderBySequenceNoAsc(pathId)
                .isEmpty()) {
            throw new IllegalArgumentException(
                    "Add at least one resource before publishing");
        }

        path.setStatus("PUBLISHED");

        return pathRepository.save(path);
    }

    @Transactional(readOnly = true)
    public List<LearningPath> getPathsByCreator(Integer creatorId) {
        return pathRepository.findByCreator_UserId(creatorId);
    }

    @Transactional(readOnly = true)
    public List<LearningPath> getPublishedPaths() {
        return pathRepository.findByStatus("PUBLISHED");
    }
}

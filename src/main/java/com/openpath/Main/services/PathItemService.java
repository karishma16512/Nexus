
package com.openpath.Main.services;

import com.openpath.Main.Repositories.LearningPathRepository;
import com.openpath.Main.Repositories.LearningResourceRepository;
import com.openpath.Main.Repositories.PathItemRepository;
import com.openpath.Main.models.LearningPath;
import com.openpath.Main.models.LearningResource;
import com.openpath.Main.models.PathItem;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class PathItemService
        extends BaseService<PathItem, Integer> {

    private final PathItemRepository itemRepository;
    private final LearningPathRepository pathRepository;
    private final LearningResourceRepository resourceRepository;

    public PathItemService(
            PathItemRepository itemRepository,
            LearningPathRepository pathRepository,
            LearningResourceRepository resourceRepository) {

        super(itemRepository);
        this.itemRepository = itemRepository;
        this.pathRepository = pathRepository;
        this.resourceRepository = resourceRepository;
    }

    @Transactional
    public PathItem addPathItem(
            Integer pathId,
            Integer resourceId,
            Integer sequenceNo,
            Integer prerequisiteItemId) {

        LearningPath path = pathRepository.findById(pathId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Path not found"));

        LearningResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Resource not found"));

        if (!"APPROVED".equalsIgnoreCase(resource.getStatus())) {
            throw new IllegalArgumentException(
                    "Only approved resources can be added");
        }

        if (sequenceNo == null || sequenceNo < 1) {
            throw new IllegalArgumentException("Invalid sequence number");
        }

        PathItem item = new PathItem();

        item.setLearningPath(path);
        item.setResource(resource);
        item.setSequenceNo(sequenceNo);

        if (prerequisiteItemId != null) {

            PathItem prerequisite = itemRepository.findById(prerequisiteItemId)
                    .orElseThrow(() ->
                            new IllegalArgumentException("Prerequisite not found"));

            if (!prerequisite.getLearningPath().getPathId().equals(pathId)) {
                throw new IllegalArgumentException(
                        "Prerequisite must belong to the same path");
            }

            checkCircularDependency(prerequisite);

            item.setPrerequisiteItem(prerequisite);
        }

        return itemRepository.save(item);
    }

    private void checkCircularDependency(PathItem prerequisite) {

        Set<Integer> visited = new HashSet<>();

        PathItem current = prerequisite;

        while (current != null) {

            if (!visited.add(current.getItemId())) {
                throw new IllegalArgumentException(
                        "Circular prerequisite dependency detected");
            }

            current = current.getPrerequisiteItem();
        }
    }

    @Transactional(readOnly = true)
    public List<PathItem> getItemsByPath(Integer pathId) {
        return itemRepository
                .findByLearningPath_PathIdOrderBySequenceNoAsc(pathId);
    }

    @Transactional
    public void deletePathItem(Integer itemId) {

        if (!itemRepository.findByPrerequisiteItem_ItemId(itemId).isEmpty()) {
            throw new IllegalArgumentException(
                    "This item is a prerequisite for another item");
        }

        itemRepository.deleteById(itemId);
    }
}

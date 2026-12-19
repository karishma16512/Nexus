package com.openpath.Main.Repositories;

import com.openpath.Main.models.ResourceProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResourceProgressRepository extends JpaRepository<ResourceProgress, Integer> {

    List<ResourceProgress> findByLearner_UserIdOrderByUpdatedAtDesc(Integer userId);

    Optional<ResourceProgress> findByLearner_UserIdAndResource_ResourceId(
            Integer userId, Integer resourceId);
}

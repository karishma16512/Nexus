
package com.openpath.Main.Repositories;

import com.openpath.Main.models.LearningResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LearningResourceRepository
        extends JpaRepository<LearningResource, Integer> {

    List<LearningResource> findByTopic(String topic);

    List<LearningResource> findByLanguage(String language);

    List<LearningResource> findByLevel(String level);

    List<LearningResource> findByFormat(String format);

    List<LearningResource> findByStatus(String status);

    List<LearningResource> findByContributor_UserId(Integer userId);

    Optional<LearningResource> findFirstByTitleIgnoreCase(String title);

    List<LearningResource> findByLanguageAndLevel(
            String language, String level);

    List<LearningResource> findByTopicAndLanguageAndLevel(
            String topic, String language, String level);

    Page<LearningResource> findByStatusAndLanguage(
            String status,
            String language,
            Pageable pageable
    );
}

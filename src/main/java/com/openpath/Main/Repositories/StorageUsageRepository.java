
package com.openpath.Main.Repositories;

import com.openpath.Main.models.StorageUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StorageUsageRepository extends JpaRepository<StorageUsage, Long> {

    List<StorageUsage> findByUser_UserId(Integer userId);
}

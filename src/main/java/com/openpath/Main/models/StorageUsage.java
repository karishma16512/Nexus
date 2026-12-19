
package com.openpath.Main.models;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "storage_usage")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class StorageUsage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "usage_id")
    private Long usageId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "total_files")
    private Integer totalFiles;

    @Column(name = "total_size_bytes")
    private Long totalSizeBytes;
}

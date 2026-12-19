
package com.openpath.Main.models;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "path_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PathItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "item_id")
    private Integer itemId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "path_id")
    private LearningPath learningPath;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resource_id")
    private LearningResource resource;

    @Column(name = "sequence_no")
    private Integer sequenceNo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prerequisite_item_id")
    private PathItem prerequisiteItem;
}

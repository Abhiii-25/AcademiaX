package com.academiax.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Maps a Faculty member to a Course they are assigned to teach.
 */
@Entity
@Table(name = "course_assignments", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"faculty_id", "course_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseAssignment extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "faculty_id", nullable = false)
    private Faculty faculty;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;
}

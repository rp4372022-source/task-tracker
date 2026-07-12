package com.rutik.task_tracker.model;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Data;

@Entity
@Data
@JsonPropertyOrder({"id","studentName","taskId","taskName","completed"})
public class Task {
    @Id
    private long id;
    private String studentName;
    private String taskId;
    private String taskName;
    private boolean completed;
}

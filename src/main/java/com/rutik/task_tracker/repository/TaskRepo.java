package com.rutik.task_tracker.repository;

import com.rutik.task_tracker.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepo extends JpaRepository<Task,Long> {
}

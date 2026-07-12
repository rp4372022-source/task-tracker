package com.rutik.task_tracker.controller;

import com.rutik.task_tracker.model.Task;
import com.rutik.task_tracker.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tasks")
public class TaskController {

    @Autowired
    TaskService service;

    @GetMapping
    public List<Task> getTasks(){
        return service.getAllTasks();
    }

    @PostMapping
    public void addTask(@RequestBody Task task){
        service.addTask(task);
    }

    @PutMapping
    public void updateTask(@RequestBody Task task){
        service.updateTask(task);
    }

    @DeleteMapping("/{id}")
    public void deleteTask(@PathVariable long id){
        service.deleteTask(id);
    }
}

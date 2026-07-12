package com.rutik.task_tracker.service;


import com.rutik.task_tracker.model.Task;
import com.rutik.task_tracker.repository.TaskRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskService {

    @Autowired
    TaskRepo repo;

    //add task
    public void addTask(Task task){
        repo.save(task);
    }

    //update task
    public void updateTask(Task task){
        repo.save(task); //same it finds and updates also
    }
    //delete task
    public void deleteTask(long id){
        repo.deleteById(id);
    }
    //show tasks
    public List<Task> getAllTasks(){
        return repo.findAll();
    }
}

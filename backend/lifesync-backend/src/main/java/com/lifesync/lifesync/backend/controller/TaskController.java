package com.lifesync.lifesync.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.lifesync.lifesync.backend.dto.TaskRequest;
import com.lifesync.lifesync.backend.dto.TaskResponse;
import com.lifesync.lifesync.backend.service.TaskService;

import jakarta.validation.Valid;
import com.lifesync.lifesync.backend.dto.TaskStatusRequest;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    // CREATE TASK
    @PostMapping
    public ResponseEntity<TaskResponse> createTask(
            @Valid @RequestBody TaskRequest request,
            Authentication authentication) {

        TaskResponse response = taskService.createTask(
                request, authentication.getName());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET ALL TASKS
    @GetMapping
    public ResponseEntity<List<TaskResponse>> getAllTasks(
            Authentication authentication) {

        return ResponseEntity.ok(
                taskService.getAllTasks(authentication.getName()));
    }

    // UPDATE TASK
    @PutMapping("/{taskId}")
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable Long taskId,
            @Valid @RequestBody TaskRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                taskService.updateTask(
                        taskId, request, authentication.getName()));
    }

    // UPDATE TASK STATUS
@PatchMapping("/{taskId}/status")
public ResponseEntity<TaskResponse> updateTaskStatus(
        @PathVariable Long taskId,
        @Valid @RequestBody TaskStatusRequest request,
        Authentication authentication) {

    TaskResponse response = taskService.updateTaskStatus(
            taskId,
            request.getStatus(),
            authentication.getName()
    );

    return ResponseEntity.ok(response);
}

    // DELETE TASK
    @DeleteMapping("/{taskId}")
    public ResponseEntity<Void> deleteTask(
            @PathVariable Long taskId,
            Authentication authentication) {

        taskService.deleteTask(taskId, authentication.getName());

        return ResponseEntity.noContent().build();
    }
}
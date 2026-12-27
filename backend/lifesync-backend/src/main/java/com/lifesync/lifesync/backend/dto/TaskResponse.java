package com.lifesync.lifesync.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.lifesync.lifesync.backend.entity.Task;

public class TaskResponse {

    private Long id;
    private String title;
    private String description;
    private LocalDate dueDate;
    private Task.Priority priority;
    private Task.Status status;
    private LocalDateTime createdAt;

    public TaskResponse(Long id, String title, String description,
                        LocalDate dueDate, Task.Priority priority,
                        Task.Status status, LocalDateTime createdAt) {

        this.id = id;
        this.title = title;
        this.description = description;
        this.dueDate = dueDate;
        this.priority = priority;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public Task.Priority getPriority() {
        return priority;
    }

    public Task.Status getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
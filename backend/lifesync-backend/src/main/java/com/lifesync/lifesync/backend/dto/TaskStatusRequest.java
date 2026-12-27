package com.lifesync.lifesync.backend.dto;

import com.lifesync.lifesync.backend.entity.Task;

import jakarta.validation.constraints.NotNull;

public class TaskStatusRequest {

    @NotNull(message = "Task status is required")
    private Task.Status status;

    public TaskStatusRequest() {
    }

    public Task.Status getStatus() {
        return status;
    }

    public void setStatus(Task.Status status) {
        this.status = status;
    }
}
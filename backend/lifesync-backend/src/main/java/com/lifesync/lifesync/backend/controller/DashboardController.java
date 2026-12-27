package com.lifesync.lifesync.backend.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lifesync.lifesync.backend.dto.DashboardResponse;
import com.lifesync.lifesync.backend.service.TaskService;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final TaskService taskService;

    public DashboardController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public DashboardResponse getDashboard(Authentication authentication) {
        return taskService.getDashboardStatistics(authentication.getName());
    }
}
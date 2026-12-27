package com.lifesync.lifesync.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lifesync.lifesync.backend.dto.TaskRequest;
import com.lifesync.lifesync.backend.dto.TaskResponse;
import com.lifesync.lifesync.backend.entity.Task;
import com.lifesync.lifesync.backend.entity.User;
import com.lifesync.lifesync.backend.repository.TaskRepository;
import com.lifesync.lifesync.backend.repository.UserRepository;
import java.time.LocalDate;

import com.lifesync.lifesync.backend.dto.DashboardResponse;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository,
            UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    // CREATE TASK
    @Transactional
    public TaskResponse createTask(TaskRequest request, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found."));

        Task task = new Task();

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setDueDate(request.getDueDate());
        task.setPriority(request.getPriority());
        task.setUser(user);

        Task savedTask = taskRepository.save(task);

        return convertToResponse(savedTask);
    }

    // GET ALL TASKS OF LOGGED-IN USER
    @Transactional(readOnly = true)
    public List<TaskResponse> getAllTasks(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found."));

        return taskRepository.findAllByUserId(user.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // UPDATE TASK
    @Transactional
    public TaskResponse updateTask(Long taskId,
            TaskRequest request,
            String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found."));

        Task task = taskRepository
                .findByIdAndUserId(taskId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Task not found."));

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setDueDate(request.getDueDate());
        task.setPriority(request.getPriority());

        Task updatedTask = taskRepository.save(task);

        return convertToResponse(updatedTask);
    }

    // DELETE TASK
    @Transactional
    public void deleteTask(Long taskId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found."));

        Task task = taskRepository
                .findByIdAndUserId(taskId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Task not found."));

        taskRepository.delete(task);
    }

    // UPDATE TASK STATUS
    @Transactional
    public TaskResponse updateTaskStatus(Long taskId,
            Task.Status status,
            String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found."));

        Task task = taskRepository
                .findByIdAndUserId(taskId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Task not found."));

        task.setStatus(status);

        Task updatedTask = taskRepository.save(task);

        return convertToResponse(updatedTask);
    }

    // GET USER DASHBOARD STATISTICS
    @Transactional(readOnly = true)
    public DashboardResponse getDashboardStatistics(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found."));

        Long userId = user.getId();

        long totalTasks = taskRepository.countByUserId(userId);

        long pendingTasks = taskRepository.countByUserIdAndStatus(
                userId, Task.Status.PENDING);

        long inProgressTasks = taskRepository.countByUserIdAndStatus(
                userId, Task.Status.IN_PROGRESS);

        long completedTasks = taskRepository.countByUserIdAndStatus(
                userId, Task.Status.COMPLETED);

        long overdueTasks = taskRepository.countByUserIdAndDueDateBeforeAndStatusNot(
                userId, LocalDate.now(), Task.Status.COMPLETED);

        return new DashboardResponse(
                totalTasks,
                pendingTasks,
                inProgressTasks,
                completedTasks,
                overdueTasks);
    }

    // CONVERT ENTITY INTO RESPONSE DTO
    private TaskResponse convertToResponse(Task task) {

        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getDueDate(),
                task.getPriority(),
                task.getStatus(),
                task.getCreatedAt());
    }
}
package com.lifesync.lifesync.backend.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.lifesync.lifesync.backend.entity.Task;
import com.lifesync.lifesync.backend.entity.Task.Status;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findAllByUserId(Long userId);

    Optional<Task> findByIdAndUserId(Long taskId, Long userId);

    void deleteByIdAndUserId(Long taskId, Long userId);

    // Dashboard statistics
    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, Status status);

    long countByUserIdAndDueDateBeforeAndStatusNot(
            Long userId, LocalDate date, Status status);
}
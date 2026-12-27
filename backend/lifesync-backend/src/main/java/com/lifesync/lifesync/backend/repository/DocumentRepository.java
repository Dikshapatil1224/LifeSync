package com.lifesync.lifesync.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.lifesync.lifesync.backend.entity.Document;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {

    List<Document> findAllByUserId(Long userId);

    Optional<Document> findByIdAndUserId(Long documentId, Long userId);

    boolean existsByStoredFilename(String storedFilename);
}
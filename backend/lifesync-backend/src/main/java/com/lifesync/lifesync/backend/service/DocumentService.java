package com.lifesync.lifesync.backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.lifesync.lifesync.backend.dto.DocumentResponse;
import com.lifesync.lifesync.backend.entity.Document;
import com.lifesync.lifesync.backend.entity.User;
import com.lifesync.lifesync.backend.repository.DocumentRepository;
import com.lifesync.lifesync.backend.repository.UserRepository;

@Service
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final UserRepository userRepository;

    private final Path storageLocation =
            Path.of("lifesync-uploads").toAbsolutePath().normalize();

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024;

    public DocumentService(
            DocumentRepository documentRepository,
            UserRepository userRepository) {

        this.documentRepository = documentRepository;
        this.userRepository = userRepository;
    }

    // UPLOAD DOCUMENT
    @Transactional
    public DocumentResponse uploadDocument(
            MultipartFile file,
            String title,
            String description,
            String email) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a file.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("Maximum file size is 10 MB.");
        }

        String originalFilename = file.getOriginalFilename();

        if (originalFilename == null || originalFilename.isBlank()) {
            throw new IllegalArgumentException("Invalid filename.");
        }

        String extension = originalFilename.substring(
                originalFilename.lastIndexOf('.') + 1).toLowerCase();

        if (!List.of("pdf", "png", "jpg", "jpeg").contains(extension)) {
            throw new IllegalArgumentException(
                    "Only PDF, PNG and JPG files are allowed.");
        }

        try {
            byte[] fileBytes = file.getBytes();

            boolean validFile =
                    (extension.equals("pdf")
                            && fileBytes.length >= 5
                            && new String(fileBytes, 0, 5)
                                    .equals("%PDF-"))
                    || (extension.equals("png")
                            && fileBytes.length >= 8
                            && fileBytes[0] == (byte) 0x89
                            && fileBytes[1] == 0x50
                            && fileBytes[2] == 0x4E
                            && fileBytes[3] == 0x47)
                    || ((extension.equals("jpg") || extension.equals("jpeg"))
                            && fileBytes.length >= 3
                            && fileBytes[0] == (byte) 0xFF
                            && fileBytes[1] == (byte) 0xD8
                            && fileBytes[2] == (byte) 0xFF);

            if (!validFile) {
                throw new IllegalArgumentException(
                        "The file content does not match its extension.");
            }

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "User not found."));

            Files.createDirectories(storageLocation);

            String storedFilename = UUID.randomUUID() + "." + extension;

            Path destination = storageLocation.resolve(storedFilename)
                    .normalize();

            if (!destination.startsWith(storageLocation)) {
                throw new IllegalArgumentException("Invalid file path.");
            }

            Files.copy(file.getInputStream(), destination);

            try {
                Document document = new Document();

                document.setTitle(
                        title == null || title.isBlank()
                                ? originalFilename
                                : title.trim());

                document.setDescription(description);
                document.setOriginalFilename(originalFilename);
                document.setStoredFilename(storedFilename);
                document.setContentType(file.getContentType());
                document.setFileSize(file.getSize());
                document.setUser(user);

                Document saved = documentRepository.save(document);

                return convertToResponse(saved);

            } catch (RuntimeException exception) {
                Files.deleteIfExists(destination);
                throw exception;
            }

        } catch (IOException exception) {
            throw new RuntimeException("Unable to upload document.", exception);
        }
    }

    // GET ALL USER DOCUMENTS
    @Transactional(readOnly = true)
    public List<DocumentResponse> getAllDocuments(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found."));

        return documentRepository.findAllByUserId(user.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // FIND DOCUMENT FOR DOWNLOAD
    @Transactional(readOnly = true)
    public Document getDocument(Long documentId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found."));

        return documentRepository.findByIdAndUserId(
                        documentId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Document not found."));
    }

    // LOAD FILE FROM STORAGE
    public Resource loadFile(String storedFilename) {

        try {
            Path filePath = storageLocation.resolve(storedFilename)
                    .normalize();

            if (!filePath.startsWith(storageLocation)) {
                throw new IllegalArgumentException("Invalid file path.");
            }

            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists() && resource.isReadable()) {
                return resource;
            }

            throw new IllegalArgumentException("File not found.");

        } catch (IOException exception) {
            throw new RuntimeException("Unable to read document.", exception);
        }
    }

    // DELETE DOCUMENT
    @Transactional
    public void deleteDocument(Long documentId, String email) {

        Document document = getDocument(documentId, email);

        Path filePath = storageLocation.resolve(
                document.getStoredFilename()).normalize();

        if (!filePath.startsWith(storageLocation)) {
            throw new IllegalArgumentException("Invalid file path.");
        }

        try {
            Files.deleteIfExists(filePath);
            documentRepository.delete(document);

        } catch (IOException exception) {
            throw new RuntimeException("Unable to delete document.", exception);
        }
    }

    // CONVERT ENTITY TO DTO
    private DocumentResponse convertToResponse(Document document) {

        return new DocumentResponse(
                document.getId(),
                document.getTitle(),
                document.getDescription(),
                document.getOriginalFilename(),
                document.getContentType(),
                document.getFileSize(),
                document.getUploadedAt()
        );
    }
}
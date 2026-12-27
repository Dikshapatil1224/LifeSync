package com.lifesync.lifesync.backend.controller;

import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.lifesync.lifesync.backend.dto.DocumentResponse;
import com.lifesync.lifesync.backend.entity.Document;
import com.lifesync.lifesync.backend.service.DocumentService;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    // UPLOAD DOCUMENT
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentResponse> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "description", required = false) String description,
            Authentication authentication) {

        DocumentResponse response = documentService.uploadDocument(
                file, title, description, authentication.getName());

        return ResponseEntity.status(201).body(response);
    }

    // GET ALL DOCUMENTS
    @GetMapping
    public List<DocumentResponse> getAllDocuments(
            Authentication authentication) {

        return documentService.getAllDocuments(authentication.getName());
    }

    // DOWNLOAD DOCUMENT
    @GetMapping("/{documentId}/download")
    public ResponseEntity<Resource> downloadDocument(
            @PathVariable Long documentId,
            Authentication authentication) {

        Document document = documentService.getDocument(
                documentId, authentication.getName());

        Resource resource = documentService.loadFile(
                document.getStoredFilename());

        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;

        if ("application/pdf".equalsIgnoreCase(document.getContentType())) {
            mediaType = MediaType.APPLICATION_PDF;
        } else if ("image/png".equalsIgnoreCase(document.getContentType())) {
            mediaType = MediaType.IMAGE_PNG;
        } else if ("image/jpeg".equalsIgnoreCase(document.getContentType())) {
            mediaType = MediaType.IMAGE_JPEG;
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\""
                                + document.getOriginalFilename().replace("\"", "")
                                + "\"")
                .body(resource);
    }

    // DELETE DOCUMENT
    @DeleteMapping("/{documentId}")
    public ResponseEntity<Void> deleteDocument(
            @PathVariable Long documentId,
            Authentication authentication) {

        documentService.deleteDocument(
                documentId, authentication.getName());

        return ResponseEntity.noContent().build();
    }
}
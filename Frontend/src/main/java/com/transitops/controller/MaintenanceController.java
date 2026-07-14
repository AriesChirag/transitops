package com.transitops.controller;

import com.transitops.dto.MaintenanceRequest;
import com.transitops.entity.MaintenanceLog;
import com.transitops.service.MaintenanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maintenance")
@RequiredArgsConstructor
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    @PostMapping
    public ResponseEntity<MaintenanceLog> create(@Valid @RequestBody MaintenanceRequest request) {
        return ResponseEntity.ok(maintenanceService.create(request));
    }

    @PostMapping("/{id}/close")
    public ResponseEntity<MaintenanceLog> close(@PathVariable Long id) {
        return ResponseEntity.ok(maintenanceService.close(id));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MaintenanceLog> getById(@PathVariable Long id) {
        return ResponseEntity.ok(maintenanceService.getById(id));
    }

    @GetMapping
    public ResponseEntity<List<MaintenanceLog>> getAll() {
        return ResponseEntity.ok(maintenanceService.getAll());
    }
}

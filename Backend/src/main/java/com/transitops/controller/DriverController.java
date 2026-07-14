package com.transitops.controller;

import com.transitops.dto.DriverRequest;
import com.transitops.entity.Driver;
import com.transitops.service.DriverService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/drivers")
@RequiredArgsConstructor
public class DriverController {

    private final DriverService driverService;
    @PreAuthorize("hasAnyRole('SAFETY_OFFICER','FLEET_MANAGER')")
    @PostMapping
    public ResponseEntity<Driver> create(@Valid @RequestBody DriverRequest request) {
        return ResponseEntity.ok(driverService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Driver> update(@PathVariable Long id, @Valid @RequestBody DriverRequest request) {
        return ResponseEntity.ok(driverService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        driverService.delete(id);
        return ResponseEntity.ok(Map.of("message", "Driver deleted"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Driver> getById(@PathVariable Long id) {
        return ResponseEntity.ok(driverService.getById(id));
    }

    @GetMapping
    public ResponseEntity<List<Driver>> getAll(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(driverService.getAll(status));
    }

    @GetMapping("/available")
    public ResponseEntity<List<Driver>> getAvailable() {
        return ResponseEntity.ok(driverService.getAvailableForDispatch());
    }
}

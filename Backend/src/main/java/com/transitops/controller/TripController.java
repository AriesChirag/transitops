package com.transitops.controller;

import com.transitops.dto.TripCompleteRequest;
import com.transitops.dto.TripRequest;
import com.transitops.entity.Trip;
import com.transitops.service.TripService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
@RequiredArgsConstructor
public class TripController {

    private final TripService tripService;
    @PreAuthorize("hasAnyRole('DRIVER','FLEET_MANAGER')")
    @PostMapping
    public ResponseEntity<Trip> create(@Valid @RequestBody TripRequest request) {
        return ResponseEntity.ok(tripService.create(request));
    }

    @PostMapping("/{id}/dispatch")
    public ResponseEntity<Trip> dispatch(@PathVariable Long id) {
        return ResponseEntity.ok(tripService.dispatch(id));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<Trip> complete(@PathVariable Long id, @RequestBody TripCompleteRequest request) {
        return ResponseEntity.ok(tripService.complete(id, request));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<Trip> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(tripService.cancel(id));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Trip> getById(@PathVariable Long id) {
        return ResponseEntity.ok(tripService.getById(id));
    }

    @GetMapping
    public ResponseEntity<List<Trip>> getAll(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(tripService.getAll(status));
    }
}

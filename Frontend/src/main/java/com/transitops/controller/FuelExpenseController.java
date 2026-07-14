package com.transitops.controller;

import com.transitops.dto.ExpenseRequest;
import com.transitops.dto.FuelLogRequest;
import com.transitops.entity.Expense;
import com.transitops.entity.FuelLog;
import com.transitops.service.FuelExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class FuelExpenseController {

    private final FuelExpenseService fuelExpenseService;

    @PostMapping("/fuel-logs")
    public ResponseEntity<FuelLog> addFuelLog(@Valid @RequestBody FuelLogRequest request) {
        return ResponseEntity.ok(fuelExpenseService.addFuelLog(request));
    }

    @GetMapping("/fuel-logs")
    public ResponseEntity<List<FuelLog>> getFuelLogs() {
        return ResponseEntity.ok(fuelExpenseService.getAllFuelLogs());
    }

    @PostMapping("/expenses")
    public ResponseEntity<Expense> addExpense(@Valid @RequestBody ExpenseRequest request) {
        return ResponseEntity.ok(fuelExpenseService.addExpense(request));
    }

    @GetMapping("/expenses")
    public ResponseEntity<List<Expense>> getExpenses() {
        return ResponseEntity.ok(fuelExpenseService.getAllExpenses());
    }

    @GetMapping("/vehicles/{id}/operational-cost")
    public ResponseEntity<Map<String, Object>> getOperationalCost(@PathVariable Long id) {
        return ResponseEntity.ok(Map.of("vehicleId", id, "totalOperationalCost", fuelExpenseService.getTotalOperationalCost(id)));
    }
}

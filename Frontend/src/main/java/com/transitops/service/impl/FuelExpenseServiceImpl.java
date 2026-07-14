package com.transitops.service.impl;

import com.transitops.dto.ExpenseRequest;
import com.transitops.dto.FuelLogRequest;
import com.transitops.entity.Expense;
import com.transitops.entity.FuelLog;
import com.transitops.entity.Vehicle;
import com.transitops.exception.ResourceNotFoundException;
import com.transitops.repository.ExpenseRepository;
import com.transitops.repository.FuelLogRepository;
import com.transitops.repository.MaintenanceLogRepository;
import com.transitops.repository.VehicleRepository;
import com.transitops.service.FuelExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FuelExpenseServiceImpl implements FuelExpenseService {

    private final FuelLogRepository fuelLogRepository;
    private final ExpenseRepository expenseRepository;
    private final VehicleRepository vehicleRepository;
    private final MaintenanceLogRepository maintenanceLogRepository;

    @Override
    public FuelLog addFuelLog(FuelLogRequest request) {
        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + request.getVehicleId()));
        FuelLog log = FuelLog.builder()
                .vehicle(vehicle)
                .liters(request.getLiters())
                .cost(request.getCost())
                .date(request.getDate() != null ? request.getDate() : LocalDate.now())
                .build();
        return fuelLogRepository.save(log);
    }

    @Override
    public List<FuelLog> getAllFuelLogs() {
        return fuelLogRepository.findAll();
    }

    @Override
    public Expense addExpense(ExpenseRequest request) {
        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + request.getVehicleId()));
        Expense expense = Expense.builder()
                .vehicle(vehicle)
                .type(request.getType())
                .amount(request.getAmount())
                .date(request.getDate() != null ? request.getDate() : LocalDate.now())
                .description(request.getDescription())
                .build();
        return expenseRepository.save(expense);
    }

    @Override
    public List<Expense> getAllExpenses() {
        return expenseRepository.findAll();
    }

    @Override
    public double getTotalOperationalCost(Long vehicleId) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + vehicleId));
        double fuelCost = fuelLogRepository.findByVehicle(vehicle).stream()
                .mapToDouble(f -> f.getCost() != null ? f.getCost() : 0.0).sum();
        double maintenanceCost = maintenanceLogRepository.findByVehicle(vehicle).stream()
                .mapToDouble(m -> m.getCost() != null ? m.getCost() : 0.0).sum();
        return fuelCost + maintenanceCost;
    }
}

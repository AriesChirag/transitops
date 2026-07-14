package com.transitops.service.impl;

import com.transitops.entity.Vehicle;
import com.transitops.enums.DriverStatus;
import com.transitops.enums.TripStatus;
import com.transitops.enums.VehicleStatus;
import com.transitops.repository.*;
import com.transitops.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;
    private final TripRepository tripRepository;
    private final FuelLogRepository fuelLogRepository;
    private final MaintenanceLogRepository maintenanceLogRepository;
    private final ExpenseRepository expenseRepository;

    @Override
    public Map<String, Object> getDashboardKpis() {
        List<Vehicle> vehicles = vehicleRepository.findAll();
        long activeVehicles = vehicles.stream().filter(v -> v.getStatus() != VehicleStatus.RETIRED).count();
        long availableVehicles = vehicles.stream().filter(v -> v.getStatus() == VehicleStatus.AVAILABLE).count();
        long inMaintenance = vehicles.stream().filter(v -> v.getStatus() == VehicleStatus.IN_SHOP).count();
        long activeTrips = tripRepository.findByStatus(TripStatus.DISPATCHED).size();
        long pendingTrips = tripRepository.findByStatus(TripStatus.DRAFT).size();
        long driversOnDuty = driverRepository.findByStatus(DriverStatus.ON_TRIP).size();

        Map<String, Object> kpis = new HashMap<>();
        kpis.put("activeVehicles", activeVehicles);
        kpis.put("availableVehicles", availableVehicles);
        kpis.put("vehiclesInMaintenance", inMaintenance);
        kpis.put("activeTrips", activeTrips);
        kpis.put("pendingTrips", pendingTrips);
        kpis.put("driversOnDuty", driversOnDuty);
        kpis.put("fleetUtilization", getFleetUtilization());
        return kpis;
    }

    @Override
    public double getFleetUtilization() {
        List<Vehicle> vehicles = vehicleRepository.findAll();
        long total = vehicles.stream().filter(v -> v.getStatus() != VehicleStatus.RETIRED).count();
        if (total == 0) return 0.0;
        long onTrip = vehicles.stream().filter(v -> v.getStatus() == VehicleStatus.ON_TRIP).count();
        return Math.round((onTrip * 10000.0 / total)) / 100.0;
    }

    @Override
    public List<Map<String, Object>> getFuelEfficiencyReport() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Vehicle vehicle : vehicleRepository.findAll()) {
            double totalFuel = fuelLogRepository.findByVehicle(vehicle).stream()
                    .mapToDouble(f -> f.getLiters() != null ? f.getLiters() : 0.0).sum();
            double totalDistance = tripRepository.findByVehicle(vehicle).stream()
                    .filter(t -> t.getStatus() == TripStatus.COMPLETED)
                    .mapToDouble(t -> t.getActualDistance() != null ? t.getActualDistance() : 0.0).sum();
            double efficiency = totalFuel > 0 ? totalDistance / totalFuel : 0.0;

            Map<String, Object> row = new HashMap<>();
            row.put("vehicleId", vehicle.getId());
            row.put("registrationNumber", vehicle.getRegistrationNumber());
            row.put("totalDistance", totalDistance);
            row.put("totalFuel", totalFuel);
            row.put("fuelEfficiency", Math.round(efficiency * 100) / 100.0);
            result.add(row);
        }
        return result;
    }

    @Override
    public List<Map<String, Object>> getOperationalCostReport() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Vehicle vehicle : vehicleRepository.findAll()) {
            double fuelCost = fuelLogRepository.findByVehicle(vehicle).stream()
                    .mapToDouble(f -> f.getCost() != null ? f.getCost() : 0.0).sum();
            double maintenanceCost = maintenanceLogRepository.findByVehicle(vehicle).stream()
                    .mapToDouble(m -> m.getCost() != null ? m.getCost() : 0.0).sum();
            double expenseCost = expenseRepository.findByVehicle(vehicle).stream()
                    .mapToDouble(e -> e.getAmount() != null ? e.getAmount() : 0.0).sum();

            Map<String, Object> row = new HashMap<>();
            row.put("vehicleId", vehicle.getId());
            row.put("registrationNumber", vehicle.getRegistrationNumber());
            row.put("fuelCost", fuelCost);
            row.put("maintenanceCost", maintenanceCost);
            row.put("otherExpenses", expenseCost);
            row.put("totalOperationalCost", fuelCost + maintenanceCost + expenseCost);
            result.add(row);
        }
        return result;
    }

    @Override
    public List<Map<String, Object>> getRoiReport() {
        // ROI = (Revenue - (Maintenance + Fuel)) / Acquisition Cost
        // Revenue is approximated here as 0 since BRD has no revenue entity; exposed as a field for future use.
        List<Map<String, Object>> result = new ArrayList<>();
        for (Vehicle vehicle : vehicleRepository.findAll()) {
            double fuelCost = fuelLogRepository.findByVehicle(vehicle).stream()
                    .mapToDouble(f -> f.getCost() != null ? f.getCost() : 0.0).sum();
            double maintenanceCost = maintenanceLogRepository.findByVehicle(vehicle).stream()
                    .mapToDouble(m -> m.getCost() != null ? m.getCost() : 0.0).sum();
            double revenue = 0.0;
            double acquisitionCost = vehicle.getAcquisitionCost() != null && vehicle.getAcquisitionCost() > 0
                    ? vehicle.getAcquisitionCost() : 1.0;
            double roi = (revenue - (maintenanceCost + fuelCost)) / acquisitionCost;

            Map<String, Object> row = new HashMap<>();
            row.put("vehicleId", vehicle.getId());
            row.put("registrationNumber", vehicle.getRegistrationNumber());
            row.put("revenue", revenue);
            row.put("maintenanceCost", maintenanceCost);
            row.put("fuelCost", fuelCost);
            row.put("acquisitionCost", vehicle.getAcquisitionCost());
            row.put("roi", Math.round(roi * 10000) / 10000.0);
            result.add(row);
        }
        return result;
    }
}

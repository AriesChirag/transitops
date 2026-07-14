package com.transitops.service.impl;

import com.transitops.dto.MaintenanceRequest;
import com.transitops.entity.MaintenanceLog;
import com.transitops.entity.Vehicle;
import com.transitops.enums.MaintenanceStatus;
import com.transitops.enums.VehicleStatus;
import com.transitops.exception.BadRequestException;
import com.transitops.exception.ResourceNotFoundException;
import com.transitops.repository.MaintenanceLogRepository;
import com.transitops.repository.VehicleRepository;
import com.transitops.service.MaintenanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MaintenanceServiceImpl implements MaintenanceService {

    private final MaintenanceLogRepository maintenanceLogRepository;
    private final VehicleRepository vehicleRepository;

    @Override
    public MaintenanceLog create(MaintenanceRequest request) {
        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + request.getVehicleId()));
        if (vehicle.getStatus() == VehicleStatus.ON_TRIP) {
            throw new BadRequestException("Vehicle is currently On Trip and cannot be sent to maintenance");
        }

        MaintenanceLog log = MaintenanceLog.builder()
                .vehicle(vehicle)
                .description(request.getDescription())
                .cost(request.getCost())
                .date(request.getDate() != null ? request.getDate() : LocalDate.now())
                .status(MaintenanceStatus.ACTIVE)
                .build();
        log = maintenanceLogRepository.save(log);

        // Creating an active maintenance record automatically changes vehicle status to In Shop
        vehicle.setStatus(VehicleStatus.IN_SHOP);
        vehicleRepository.save(vehicle);

        return log;
    }

    @Override
    public MaintenanceLog close(Long id) {
        MaintenanceLog log = getById(id);
        if (log.getStatus() == MaintenanceStatus.CLOSED) {
            throw new BadRequestException("Maintenance record already closed");
        }
        log.setStatus(MaintenanceStatus.CLOSED);
        maintenanceLogRepository.save(log);

        // Closing maintenance restores the vehicle to Available (unless retired)
        Vehicle vehicle = log.getVehicle();
        if (vehicle.getStatus() != VehicleStatus.RETIRED) {
            vehicle.setStatus(VehicleStatus.AVAILABLE);
            vehicleRepository.save(vehicle);
        }
        return log;
    }

    @Override
    public List<MaintenanceLog> getAll() {
        return maintenanceLogRepository.findAll();
    }

    @Override
    public MaintenanceLog getById(Long id) {
        return maintenanceLogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance record not found: " + id));
    }
}

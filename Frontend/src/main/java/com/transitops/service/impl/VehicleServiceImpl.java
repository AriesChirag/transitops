package com.transitops.service.impl;

import com.transitops.dto.VehicleRequest;
import com.transitops.entity.Vehicle;
import com.transitops.enums.VehicleStatus;
import com.transitops.exception.BadRequestException;
import com.transitops.exception.ResourceNotFoundException;
import com.transitops.repository.VehicleRepository;
import com.transitops.service.VehicleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleServiceImpl implements VehicleService {

    private final VehicleRepository vehicleRepository;

    @Override
    public Vehicle create(VehicleRequest request) {
        if (vehicleRepository.existsByRegistrationNumber(request.getRegistrationNumber())) {
            throw new BadRequestException("Registration number already exists: " + request.getRegistrationNumber());
        }
        Vehicle vehicle = Vehicle.builder()
                .registrationNumber(request.getRegistrationNumber())
                .name(request.getName())
                .type(request.getType())
                .maxLoadCapacity(request.getMaxLoadCapacity())
                .odometer(request.getOdometer() != null ? request.getOdometer() : 0.0)
                .acquisitionCost(request.getAcquisitionCost())
                .region(request.getRegion())
                .status(request.getStatus() != null ? request.getStatus() : VehicleStatus.AVAILABLE)
                .build();
        return vehicleRepository.save(vehicle);
    }

    @Override
    public Vehicle update(Long id, VehicleRequest request) {
        Vehicle vehicle = getById(id);
        if (!vehicle.getRegistrationNumber().equals(request.getRegistrationNumber())
                && vehicleRepository.existsByRegistrationNumber(request.getRegistrationNumber())) {
            throw new BadRequestException("Registration number already exists: " + request.getRegistrationNumber());
        }
        vehicle.setRegistrationNumber(request.getRegistrationNumber());
        vehicle.setName(request.getName());
        vehicle.setType(request.getType());
        vehicle.setMaxLoadCapacity(request.getMaxLoadCapacity());
        if (request.getOdometer() != null) vehicle.setOdometer(request.getOdometer());
        vehicle.setAcquisitionCost(request.getAcquisitionCost());
        vehicle.setRegion(request.getRegion());
        if (request.getStatus() != null) vehicle.setStatus(request.getStatus());
        return vehicleRepository.save(vehicle);
    }

    @Override
    public void delete(Long id) {
        Vehicle vehicle = getById(id);
        vehicleRepository.delete(vehicle);
    }

    @Override
    public Vehicle getById(Long id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + id));
    }

    @Override
    public List<Vehicle> getAll(String type, String status, String region) {
        List<Vehicle> vehicles = vehicleRepository.findAll();
        return vehicles.stream()
                .filter(v -> type == null || type.isBlank() || type.equalsIgnoreCase(v.getType()))
                .filter(v -> status == null || status.isBlank() || status.equalsIgnoreCase(v.getStatus().name()))
                .filter(v -> region == null || region.isBlank() || region.equalsIgnoreCase(v.getRegion()))
                .toList();
    }

    @Override
    public List<Vehicle> getAvailableForDispatch() {
        return vehicleRepository.findByStatus(VehicleStatus.AVAILABLE);
    }
}

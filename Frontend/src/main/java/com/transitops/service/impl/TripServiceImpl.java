package com.transitops.service.impl;

import com.transitops.dto.TripCompleteRequest;
import com.transitops.dto.TripRequest;
import com.transitops.entity.Driver;
import com.transitops.entity.Trip;
import com.transitops.entity.Vehicle;
import com.transitops.enums.DriverStatus;
import com.transitops.enums.TripStatus;
import com.transitops.enums.VehicleStatus;
import com.transitops.exception.BadRequestException;
import com.transitops.exception.ResourceNotFoundException;
import com.transitops.repository.DriverRepository;
import com.transitops.repository.TripRepository;
import com.transitops.repository.VehicleRepository;
import com.transitops.service.TripService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TripServiceImpl implements TripService {

    private final TripRepository tripRepository;
    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;

    @Override
    public Trip create(TripRequest request) {
        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + request.getVehicleId()));
        Driver driver = driverRepository.findById(request.getDriverId())
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found: " + request.getDriverId()));

        validateVehicleAndDriverForAssignment(vehicle, driver, request.getCargoWeight());

        Trip trip = Trip.builder()
                .source(request.getSource())
                .destination(request.getDestination())
                .vehicle(vehicle)
                .driver(driver)
                .cargoWeight(request.getCargoWeight())
                .plannedDistance(request.getPlannedDistance())
                .status(TripStatus.DRAFT)
                .build();
        return tripRepository.save(trip);
    }

    private void validateVehicleAndDriverForAssignment(Vehicle vehicle, Driver driver, Double cargoWeight) {
        // Retired or In Shop vehicles must never appear in dispatch selection
        if (vehicle.getStatus() == VehicleStatus.RETIRED || vehicle.getStatus() == VehicleStatus.IN_SHOP) {
            throw new BadRequestException("Vehicle is " + vehicle.getStatus() + " and cannot be assigned to a trip");
        }
        // Vehicle already On Trip cannot be assigned again
        if (vehicle.getStatus() == VehicleStatus.ON_TRIP) {
            throw new BadRequestException("Vehicle is already On Trip");
        }
        // Drivers with expired license or Suspended cannot be assigned
        if (driver.getStatus() == DriverStatus.SUSPENDED) {
            throw new BadRequestException("Driver is Suspended and cannot be assigned to a trip");
        }
        if (driver.getLicenseExpiryDate() != null && driver.getLicenseExpiryDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Driver's license has expired and cannot be assigned to a trip");
        }
        if (driver.getStatus() == DriverStatus.ON_TRIP) {
            throw new BadRequestException("Driver is already On Trip");
        }
        // Cargo weight must not exceed max load capacity
        if (cargoWeight != null && vehicle.getMaxLoadCapacity() != null && cargoWeight > vehicle.getMaxLoadCapacity()) {
            throw new BadRequestException("Cargo weight (" + cargoWeight + ") exceeds vehicle max load capacity (" + vehicle.getMaxLoadCapacity() + ")");
        }
    }

    @Override
    public Trip dispatch(Long id) {
        Trip trip = getById(id);
        if (trip.getStatus() != TripStatus.DRAFT) {
            throw new BadRequestException("Only DRAFT trips can be dispatched. Current status: " + trip.getStatus());
        }
        Vehicle vehicle = trip.getVehicle();
        Driver driver = trip.getDriver();
        validateVehicleAndDriverForAssignment(vehicle, driver, trip.getCargoWeight());

        vehicle.setStatus(VehicleStatus.ON_TRIP);
        driver.setStatus(DriverStatus.ON_TRIP);
        vehicleRepository.save(vehicle);
        driverRepository.save(driver);

        trip.setStatus(TripStatus.DISPATCHED);
        trip.setDispatchedAt(LocalDateTime.now());
        return tripRepository.save(trip);
    }

    @Override
    public Trip complete(Long id, TripCompleteRequest request) {
        Trip trip = getById(id);
        if (trip.getStatus() != TripStatus.DISPATCHED) {
            throw new BadRequestException("Only DISPATCHED trips can be completed. Current status: " + trip.getStatus());
        }
        Vehicle vehicle = trip.getVehicle();
        Driver driver = trip.getDriver();

        trip.setActualDistance(request.getActualDistance());
        trip.setFuelConsumed(request.getFuelConsumed());
        trip.setStatus(TripStatus.COMPLETED);
        trip.setCompletedAt(LocalDateTime.now());

        if (request.getFinalOdometer() != null) {
            vehicle.setOdometer(request.getFinalOdometer());
        } else if (request.getActualDistance() != null && vehicle.getOdometer() != null) {
            vehicle.setOdometer(vehicle.getOdometer() + request.getActualDistance());
        }
        vehicle.setStatus(VehicleStatus.AVAILABLE);
        driver.setStatus(DriverStatus.AVAILABLE);
        vehicleRepository.save(vehicle);
        driverRepository.save(driver);

        return tripRepository.save(trip);
    }

    @Override
    public Trip cancel(Long id) {
        Trip trip = getById(id);
        if (trip.getStatus() == TripStatus.COMPLETED || trip.getStatus() == TripStatus.CANCELLED) {
            throw new BadRequestException("Cannot cancel a trip that is already " + trip.getStatus());
        }
        boolean wasDispatched = trip.getStatus() == TripStatus.DISPATCHED;
        trip.setStatus(TripStatus.CANCELLED);

        if (wasDispatched) {
            Vehicle vehicle = trip.getVehicle();
            Driver driver = trip.getDriver();
            vehicle.setStatus(VehicleStatus.AVAILABLE);
            driver.setStatus(DriverStatus.AVAILABLE);
            vehicleRepository.save(vehicle);
            driverRepository.save(driver);
        }
        return tripRepository.save(trip);
    }

    @Override
    public Trip getById(Long id) {
        return tripRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found: " + id));
    }

    @Override
    public List<Trip> getAll(String status) {
        if (status == null || status.isBlank()) return tripRepository.findAll();
        return tripRepository.findByStatus(TripStatus.valueOf(status.toUpperCase()));
    }
}

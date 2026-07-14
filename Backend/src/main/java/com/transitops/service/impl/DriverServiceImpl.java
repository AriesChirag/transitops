package com.transitops.service.impl;

import com.transitops.dto.DriverRequest;
import com.transitops.entity.Driver;
import com.transitops.enums.DriverStatus;
import com.transitops.exception.BadRequestException;
import com.transitops.exception.ResourceNotFoundException;
import com.transitops.repository.DriverRepository;
import com.transitops.service.DriverService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DriverServiceImpl implements DriverService {

    private final DriverRepository driverRepository;

    @Override
    public Driver create(DriverRequest request) {
        if (driverRepository.existsByLicenseNumber(request.getLicenseNumber())) {
            throw new BadRequestException("License number already exists: " + request.getLicenseNumber());
        }
        Driver driver = Driver.builder()
                .name(request.getName())
                .licenseNumber(request.getLicenseNumber())
                .licenseCategory(request.getLicenseCategory())
                .licenseExpiryDate(request.getLicenseExpiryDate())
                .contactNumber(request.getContactNumber())
                .safetyScore(request.getSafetyScore() != null ? request.getSafetyScore() : 100.0)
                .status(request.getStatus() != null ? request.getStatus() : DriverStatus.AVAILABLE)
                .build();
        return driverRepository.save(driver);
    }

    @Override
    public Driver update(Long id, DriverRequest request) {
        Driver driver = getById(id);
        if (!driver.getLicenseNumber().equals(request.getLicenseNumber())
                && driverRepository.existsByLicenseNumber(request.getLicenseNumber())) {
            throw new BadRequestException("License number already exists: " + request.getLicenseNumber());
        }
        driver.setName(request.getName());
        driver.setLicenseNumber(request.getLicenseNumber());
        driver.setLicenseCategory(request.getLicenseCategory());
        driver.setLicenseExpiryDate(request.getLicenseExpiryDate());
        driver.setContactNumber(request.getContactNumber());
        if (request.getSafetyScore() != null) driver.setSafetyScore(request.getSafetyScore());
        if (request.getStatus() != null) driver.setStatus(request.getStatus());
        return driverRepository.save(driver);
    }

    @Override
    public void delete(Long id) {
        driverRepository.delete(getById(id));
    }

    @Override
    public Driver getById(Long id) {
        return driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found: " + id));
    }

    @Override
    public List<Driver> getAll(String status) {
        List<Driver> drivers = driverRepository.findAll();
        return drivers.stream()
                .filter(d -> status == null || status.isBlank() || status.equalsIgnoreCase(d.getStatus().name()))
                .toList();
    }

    @Override
    public List<Driver> getAvailableForDispatch() {
        LocalDate today = LocalDate.now();
        return driverRepository.findByStatus(DriverStatus.AVAILABLE).stream()
                .filter(d -> d.getLicenseExpiryDate() == null || !d.getLicenseExpiryDate().isBefore(today))
                .toList();
    }
}

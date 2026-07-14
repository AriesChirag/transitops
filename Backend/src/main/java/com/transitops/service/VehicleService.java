package com.transitops.service;

import com.transitops.dto.VehicleRequest;
import com.transitops.entity.Vehicle;
import java.util.List;

public interface VehicleService {
    Vehicle create(VehicleRequest request);
    Vehicle update(Long id, VehicleRequest request);
    void delete(Long id);
    Vehicle getById(Long id);
    List<Vehicle> getAll(String type, String status, String region);
    List<Vehicle> getAvailableForDispatch();
}

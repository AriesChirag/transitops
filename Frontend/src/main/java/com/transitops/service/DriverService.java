package com.transitops.service;

import com.transitops.dto.DriverRequest;
import com.transitops.entity.Driver;
import java.util.List;

public interface DriverService {
    Driver create(DriverRequest request);
    Driver update(Long id, DriverRequest request);
    void delete(Long id);
    Driver getById(Long id);
    List<Driver> getAll(String status);
    List<Driver> getAvailableForDispatch();
}

package com.transitops.service;

import com.transitops.dto.MaintenanceRequest;
import com.transitops.entity.MaintenanceLog;
import java.util.List;

public interface MaintenanceService {
    MaintenanceLog create(MaintenanceRequest request);
    MaintenanceLog close(Long id);
    List<MaintenanceLog> getAll();
    MaintenanceLog getById(Long id);
}

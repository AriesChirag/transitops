package com.transitops.repository;

import com.transitops.entity.MaintenanceLog;
import com.transitops.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MaintenanceLogRepository extends JpaRepository<MaintenanceLog, Long> {
    List<MaintenanceLog> findByVehicle(Vehicle vehicle);
}

package com.transitops.service;

import java.util.List;
import java.util.Map;

public interface ReportService {
    Map<String, Object> getDashboardKpis();
    List<Map<String, Object>> getFuelEfficiencyReport();
    List<Map<String, Object>> getOperationalCostReport();
    List<Map<String, Object>> getRoiReport();
    double getFleetUtilization();
}

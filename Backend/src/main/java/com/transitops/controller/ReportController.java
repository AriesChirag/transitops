package com.transitops.controller;

import com.transitops.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard() {
        return ResponseEntity.ok(reportService.getDashboardKpis());
    }

    @GetMapping("/fuel-efficiency")
    public ResponseEntity<List<Map<String, Object>>> getFuelEfficiency() {
        return ResponseEntity.ok(reportService.getFuelEfficiencyReport());
    }

    @GetMapping("/operational-cost")
    public ResponseEntity<List<Map<String, Object>>> getOperationalCost() {
        return ResponseEntity.ok(reportService.getOperationalCostReport());
    }
    @PreAuthorize("hasAnyRole('FINANCIAL_ANALYST','FLEET_MANAGER')")
    @GetMapping("/roi")
    public ResponseEntity<List<Map<String, Object>>> getRoi() {
        return ResponseEntity.ok(reportService.getRoiReport());
    }

    @GetMapping("/utilization")
    public ResponseEntity<Map<String, Object>> getUtilization() {
        return ResponseEntity.ok(Map.of("fleetUtilization", reportService.getFleetUtilization()));
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportCsv(@RequestParam(defaultValue = "operational-cost") String report) {
        List<Map<String, Object>> data;
        String filename;
        switch (report) {
            case "fuel-efficiency" -> { data = reportService.getFuelEfficiencyReport(); filename = "fuel-efficiency.csv"; }
            case "roi" -> { data = reportService.getRoiReport(); filename = "roi.csv"; }
            default -> { data = reportService.getOperationalCostReport(); filename = "operational-cost.csv"; }
        }

        StringBuilder csv = new StringBuilder();
        if (!data.isEmpty()) {
            List<String> headers = data.get(0).keySet().stream().toList();
            csv.append(String.join(",", headers)).append("\n");
            for (Map<String, Object> row : data) {
                csv.append(headers.stream().map(h -> String.valueOf(row.get(h))).collect(Collectors.joining(","))).append("\n");
            }
        }

        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename);
        return ResponseEntity.ok().headers(headers).contentType(MediaType.parseMediaType("text/csv")).body(csv.toString());
    }
}

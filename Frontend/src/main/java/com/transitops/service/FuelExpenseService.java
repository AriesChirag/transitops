package com.transitops.service;

import com.transitops.dto.ExpenseRequest;
import com.transitops.dto.FuelLogRequest;
import com.transitops.entity.Expense;
import com.transitops.entity.FuelLog;
import java.util.List;

public interface FuelExpenseService {
    FuelLog addFuelLog(FuelLogRequest request);
    List<FuelLog> getAllFuelLogs();
    Expense addExpense(ExpenseRequest request);
    List<Expense> getAllExpenses();
    double getTotalOperationalCost(Long vehicleId);
}

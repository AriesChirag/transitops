package com.transitops.repository;

import com.transitops.entity.Expense;
import com.transitops.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByVehicle(Vehicle vehicle);
}

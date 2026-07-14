package com.transitops.service;

import com.transitops.dto.TripCompleteRequest;
import com.transitops.dto.TripRequest;
import com.transitops.entity.Trip;
import java.util.List;

public interface TripService {
    Trip create(TripRequest request);
    Trip dispatch(Long id);
    Trip complete(Long id, TripCompleteRequest request);
    Trip cancel(Long id);
    Trip getById(Long id);
    List<Trip> getAll(String status);
}

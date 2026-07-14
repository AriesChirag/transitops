package com.transitops.entity;

import com.transitops.enums.VehicleStatus;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "vehicles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Vehicle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "registration_number", nullable = false, unique = true)
    private String registrationNumber;

    @Column(name = "name")
    private String name;

    private String type;

    @Column(name = "max_load_capacity")
    private Double maxLoadCapacity;

    private Double odometer;

    @Column(name = "acquisition_cost")
    private Double acquisitionCost;

    private String region;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private VehicleStatus status = VehicleStatus.AVAILABLE;
}

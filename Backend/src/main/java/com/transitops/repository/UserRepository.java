package com.transitops.repository;

import com.transitops.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByContactNumber(String contactNumber);
    Optional<User> findByEmailOrContactNumber(String email, String contactNumber);
    Optional<User> findByResetToken(String resetToken);
    boolean existsByEmail(String email);
}
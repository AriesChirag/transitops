package com.transitops.config;

import com.transitops.entity.Role;
import com.transitops.entity.User;
import com.transitops.enums.RoleName;
import com.transitops.repository.RoleRepository;
import com.transitops.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        for (RoleName roleName : RoleName.values()) {
            roleRepository.findByName(roleName)
                    .orElseGet(() -> roleRepository.save(Role.builder().name(roleName).build()));
        }

        seedUser("Fleet Manager", "manager@transitops.com", RoleName.FLEET_MANAGER);
        seedUser("Driver", "driver@transitops.com", RoleName.DRIVER);
        seedUser("Safety Officer", "safety@transitops.com", RoleName.SAFETY_OFFICER);
        seedUser("Financial Analyst", "finance@transitops.com", RoleName.FINANCIAL_ANALYST);
    }

    private void seedUser(String name, String email, RoleName roleName) {
        if (!userRepository.existsByEmail(email)) {
            Role role = roleRepository.findByName(roleName).orElseThrow();
            User user = User.builder()
                    .name(name)
                    .email(email)
                    .password(passwordEncoder.encode("password123"))
                    .role(role)
                    .build();
            userRepository.save(user);
        }
    }
}

package com.academiax.config;

import com.academiax.constant.RoleType;
import com.academiax.constant.UserStatus;
import com.academiax.entity.Department;
import com.academiax.entity.Role;
import com.academiax.entity.User;
import com.academiax.repository.DepartmentRepository;
import com.academiax.repository.RoleRepository;
import com.academiax.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds the database on application startup with:
 *  - The 3 system roles (ROLE_ADMIN, ROLE_FACULTY, ROLE_STUDENT)
 *  - The 7 standard departments
 *  - A default Admin user (email: admin@academiax.com / password: Admin@123)
 *
 * Safe to run on every startup - only inserts data if missing.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private static final List<String[]> DEPARTMENTS = List.of(
            new String[]{"Computer Science and Engineering", "CSE"},
            new String[]{"Information Technology", "IT"},
            new String[]{"Electronics and Communication Engineering", "ECE"},
            new String[]{"Electrical and Electronics Engineering", "EEE"},
            new String[]{"Artificial Intelligence and Machine Learning", "AIML"},
            new String[]{"Mechanical Engineering", "MECH"},
            new String[]{"Civil Engineering", "CIVIL"}
    );

    @Override
    public void run(String... args) {
        seedRoles();
        seedDepartments();
        seedAdminUser();
    }

    private void seedRoles() {
        for (RoleType roleType : RoleType.values()) {
            roleRepository.findByRoleName(roleType).orElseGet(() -> {
                log.info("Seeding role: {}", roleType);
                return roleRepository.save(Role.builder().roleName(roleType).build());
            });
        }
    }

    private void seedDepartments() {
        for (String[] dept : DEPARTMENTS) {
            String name = dept[0];
            String code = dept[1];
            if (!departmentRepository.existsByCode(code)) {
                log.info("Seeding department: {} ({})", name, code);
                departmentRepository.save(Department.builder().name(name).code(code).build());
            }
        }
    }

    private void seedAdminUser() {
        String adminEmail = "admin@academiax.com";
        if (!userRepository.existsByEmail(adminEmail)) {
            Role adminRole = roleRepository.findByRoleName(RoleType.ROLE_ADMIN)
                    .orElseThrow(() -> new IllegalStateException("ROLE_ADMIN not seeded"));

            User admin = User.builder()
                    .name("System Administrator")
                    .email(adminEmail)
                    .phone("9999999999")
                    .password(passwordEncoder.encode("Admin@123"))
                    .role(adminRole)
                    .status(UserStatus.ACTIVE)
                    .build();

            userRepository.save(admin);
            log.info("Default admin created -> email: {}, password: Admin@123", adminEmail);
        }
    }
}

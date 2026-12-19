
package com.openpath.Main.Repositories;

import com.openpath.Main.models.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Query;

public interface UserRepository extends JpaRepository<User, Integer> {

    Optional<User> findByEmail(String email);
	List<User> findByRoleAndAccountStatus(String string, String string2);
	long countByRole(String role);
	long countByRoleAndAccountStatus(String role, String accountStatus);
}


package com.openpath.Main.services;

import com.openpath.Main.Repositories.UserRepository;
import com.openpath.Main.models.User;

import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class UserService extends BaseService<User, Integer> {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        super(userRepository);
        this.userRepository = userRepository;
    }

    @Transactional
    public User createUser(User user) {

        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email already exists");
        }

        user.setCreatedAt(LocalDateTime.now());

        return userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public User getByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));
    }

    @Transactional
    public User updateUser(Integer userId, User updatedUser) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (!user.getEmail().equals(updatedUser.getEmail())
                 && userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email already exists");
        }

        user.setName(updatedUser.getName());
        user.setEmail(updatedUser.getEmail());
        user.setRole(updatedUser.getRole());
        user.setPreferredLanguage(updatedUser.getPreferredLanguage());

        return userRepository.save(user);
    }

	public @Nullable Object getAllUsers() {
		// TODO Auto-generated method stub
		return null;
	}

	public @Nullable Object getUserById(Integer id) {
		// TODO Auto-generated method stub
		return null;
	}

	public @Nullable Object UsergetByEmail(String email) {
		// TODO Auto-generated method stub
		return null;
	}

	public void deleteUser(Integer id) {
		// TODO Auto-generated method stub
		
	}
}

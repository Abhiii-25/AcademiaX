package com.academiax.service;

import com.academiax.dto.request.LoginRequest;
import com.academiax.dto.response.LoginResponse;
import com.academiax.dto.response.UserResponse;

public interface AuthService {
    LoginResponse login(LoginRequest request);
    UserResponse getCurrentUserDetails();
}

package com.smarttransit.service;

import com.smarttransit.dto.auth.AuthResponse;
import com.smarttransit.dto.auth.LoginRequest;
import com.smarttransit.dto.auth.RegisterRequest;
import com.smarttransit.dto.user.UserResponse;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    UserResponse getCurrentUser(String email);
}

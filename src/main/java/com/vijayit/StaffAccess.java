package com.vijayit;

import com.vijayit.controller.DoctorControler;
import jakarta.servlet.http.*;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.*;

@Configuration
public class StaffAccess implements WebMvcConfigurer, HandlerInterceptor {
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(this).excludePathPatterns("/login","/logout","/forgot","/reset");
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!(handler instanceof HandlerMethod method) || method.getBeanType()!=DoctorControler.class
                || "OPTIONS".equals(request.getMethod())) return true;
        HttpSession session = request.getSession(false);
        Object role = session == null ? null : session.getAttribute("staffRole");
        if ("admin".equals(role) || "doctor".equals(role)) return true;
        response.setStatus(403);
        return false;
    }
}

package com.jobportal.job_portal_backend.controller;

import com.jobportal.job_portal_backend.dto.CompanyDto;
import com.jobportal.job_portal_backend.dto.UserDto;
import com.jobportal.job_portal_backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin
public class AdminController {

    private final AdminService adminservice;


    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(adminservice.getAllUsers());
    }

    @DeleteMapping("/job/{id}")
    public ResponseEntity<String> deleteJob(@PathVariable Long id) {
        adminservice.deleteJobById(id);
        return ResponseEntity.ok("Job deleted");
    }

    @GetMapping("/companies")
    public ResponseEntity<List<CompanyDto>> getAllCompanies(){
        return ResponseEntity.ok(adminservice.getAllCompanies());
    }

    @DeleteMapping("/company/{id}")
    public ResponseEntity<String> deleteCompany(@PathVariable Long id){
        adminservice.deleteCompanyById(id);
        return ResponseEntity.ok("Company deleted");
    }

    @DeleteMapping("/user/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        adminservice.deleteUserById(id);
        return ResponseEntity.ok("User deleted");
    }
}


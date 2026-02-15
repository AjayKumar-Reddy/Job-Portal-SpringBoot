package com.jobportal.job_portal_backend.controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin
public class Simple {
    @GetMapping("/")
    public String gretting(){
        return "Welocome to job portal!!";
    }
}

package com.jobportal.job_portal_backend.service;

import com.jobportal.job_portal_backend.dto.JobRequest;
import com.jobportal.job_portal_backend.dto.JobResponse;
import com.jobportal.job_portal_backend.dto.mapper.PortalMapper;
import com.jobportal.job_portal_backend.entity.Company;
import com.jobportal.job_portal_backend.entity.Job;
import com.jobportal.job_portal_backend.entity.Role;
import com.jobportal.job_portal_backend.entity.User;
import com.jobportal.job_portal_backend.exception.ForbiddenException;
import com.jobportal.job_portal_backend.exception.ResourceNotFoundException;
import com.jobportal.job_portal_backend.repository.ApplicationRepository;
import com.jobportal.job_portal_backend.repository.CompanyRepository;
import com.jobportal.job_portal_backend.repository.JobRepository;
import com.jobportal.job_portal_backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobServiceImplTest {

    @Mock
    private JobRepository jobRepository;

    @Mock
    private CompanyRepository companyRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ApplicationRepository applicationRepository;

    @Mock
    private PortalMapper portalMapper;

    @Mock
    private com.jobportal.job_portal_backend.kafka.producer.KafkaProducerService kafkaProducerService;

    @InjectMocks
    private JobServiceImpl jobService;

    private User recruiter;
    private Company company;
    private JobRequest jobRequest;
    private Job job;
    private Authentication authentication;

    @BeforeEach
    void setUp() {
        recruiter = new User();
        recruiter.setId(1L);
        recruiter.setEmail("recruiter@example.com");
        recruiter.setRole(Role.RECRUITER);

        company = new Company();
        company.setId(1L);
        company.setName("Tech Corp");
        company.setRecruiter(recruiter);

        jobRequest = new JobRequest();
        jobRequest.setTitle("Software Engineer");
        jobRequest.setDescription("Write Java code");
        jobRequest.setLocation("Remote");
        jobRequest.setSalary(100000.0);
        jobRequest.setJobType("Full-time");
        jobRequest.setCompanyId(1L);

        job = Job.builder()
                .id(1L)
                .title("Software Engineer")
                .description("Write Java code")
                .location("Remote")
                .salary(100000.0)
                .jobType("Full-time")
                .company(company)
                .build();

        authentication = mock(Authentication.class);
    }

    @Test
    void createJob_Success() {
        when(authentication.getName()).thenReturn("recruiter@example.com");
        when(userRepository.findByEmail("recruiter@example.com")).thenReturn(Optional.of(recruiter));
        when(companyRepository.findById(1L)).thenReturn(Optional.of(company));
        when(jobRepository.save(any(Job.class))).thenReturn(job);
        
        JobResponse expectedResponse = JobResponse.builder()
                .id(1L)
                .title("Software Engineer")
                .companyName("Tech Corp")
                .build();
        when(portalMapper.toJobResponse(any(Job.class))).thenReturn(expectedResponse);

        JobResponse result = jobService.createJob(jobRequest, authentication);

        assertNotNull(result);
        assertEquals("Software Engineer", result.getTitle());
        verify(jobRepository, times(1)).save(any(Job.class));
    }

    @Test
    void createJob_UnauthorizedRecruiter_ThrowsForbiddenException() {
        when(authentication.getName()).thenReturn("recruiter@example.com");
        User otherRecruiter = new User();
        otherRecruiter.setId(2L);
        company.setRecruiter(otherRecruiter); // Company belongs to another recruiter

        when(userRepository.findByEmail("recruiter@example.com")).thenReturn(Optional.of(recruiter));
        when(companyRepository.findById(1L)).thenReturn(Optional.of(company));

        assertThrows(ForbiddenException.class, () -> jobService.createJob(jobRequest, authentication));
        verify(jobRepository, never()).save(any(Job.class));
    }

    @Test
    void getJobById_Success() {
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job));
        JobResponse expectedResponse = JobResponse.builder()
                .id(1L)
                .title("Software Engineer")
                .build();
        when(portalMapper.toJobResponse(job)).thenReturn(expectedResponse);

        JobResponse result = jobService.getJobById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
    }

    @Test
    void getJobById_NotFound_ThrowsResourceNotFoundException() {
        when(jobRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> jobService.getJobById(1L));
    }
}

package com.kiet.placement.repository;

import com.kiet.placement.model.Application;
import com.kiet.placement.model.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByStudentIdOrderByAppliedAtDesc(Long studentId);
    List<Application> findByDriveIdOrderByAppliedAtDesc(Long driveId);
    List<Application> findByDriveRecruiterIdOrderByAppliedAtDesc(Long recruiterId);
    List<Application> findAllByOrderByAppliedAtDesc();
    Optional<Application> findByStudentIdAndDriveId(Long studentId, Long driveId);
    boolean existsByStudentIdAndDriveId(Long studentId, Long driveId);
    long countByDriveId(Long driveId);
    long countByDriveIdAndStatus(Long driveId, ApplicationStatus status);
    long countByStudentId(Long studentId);
    long countByStatus(ApplicationStatus status);
    void deleteByDriveId(Long driveId);
}

package groupd.backend.Repositories;

import groupd.backend.Entities.DeviceBrand;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DeviceBrandRepository extends JpaRepository<DeviceBrand, Long> {

    Optional<DeviceBrand> findByBrandName(String brandName);

    boolean existsByBrandName(String brandName);

    List<DeviceBrand> findAllByBrandName(String brandName);
}
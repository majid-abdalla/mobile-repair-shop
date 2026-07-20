package groupd.backend.Repositories;

import groupd.backend.Entities.DeviceBrand;
import groupd.backend.Entities.DeviceModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DeviceModelRepository extends JpaRepository<DeviceModel, Long> {

    Optional<DeviceModel> findByModelName(String modelName);

    boolean existsByModelName(String modelName);

    List<DeviceModel> findAllByModelName(String modelName);

    // Find all models by brand
    List<DeviceModel> findByBrand(DeviceBrand brand);

    // Find all models by brand id
    List<DeviceModel> findByBrandId(Long brandId);

    // Check if model exists under a specific brand
    boolean existsByModelNameAndBrandId(String modelName, Long brandId);

    // Find a model by name and brand
    Optional<DeviceModel> findByModelNameAndBrandId(String modelName, Long brandId);
}
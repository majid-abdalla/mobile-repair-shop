package groupd.backend.Services;

import groupd.backend.Entities.DeviceBrand;
import groupd.backend.Exceptions.ResourceNotFoundException;
import groupd.backend.Repositories.DeviceBrandRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DeviceBrandService {

    private final DeviceBrandRepository deviceBrandRepository;

    public List<DeviceBrand> findAllBrands() {
        return deviceBrandRepository.findAll();
    }

    public DeviceBrand findBrandById(Long id) {
        return deviceBrandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Device Brand not found"));
    }

    public DeviceBrand createBrand(DeviceBrand deviceBrand) {

        if (deviceBrandRepository.existsByBrandName(deviceBrand.getBrandName())) {
            throw new RuntimeException("Brand already exists");
        }

        return deviceBrandRepository.save(deviceBrand);
    }

    public DeviceBrand updateBrand(Long id, DeviceBrand updatedBrand) {

        DeviceBrand brand = deviceBrandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Device Brand not found"));

        brand.setBrandName(updatedBrand.getBrandName());

        return deviceBrandRepository.save(brand);
    }

    public void deleteBrand(Long id) {

        DeviceBrand brand = deviceBrandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Device Brand not found"));

        deviceBrandRepository.delete(brand);
    }
}
package com.mobileRepair.mobileRepair.service;

import com.mobileRepair.mobileRepair.entity.DeviceBrand;
import com.mobileRepair.mobileRepair.repository.DeviceBrandRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class DeviceBrandService {

    private final DeviceBrandRepository deviceBrandRepository;

    public DeviceBrandService(DeviceBrandRepository deviceBrandRepository) {
        this.deviceBrandRepository = deviceBrandRepository;
    }

    public List<DeviceBrand> getAllBrands() {
        return deviceBrandRepository.findAll();
    }

    public DeviceBrand getBrandById(Long id) {
        return deviceBrandRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Brand not found"));
    }

    public DeviceBrand createBrand(DeviceBrand brand) {
        return deviceBrandRepository.save(brand);
    }

    public DeviceBrand updateBrand(Long id, DeviceBrand updated) {
        DeviceBrand brand = getBrandById(id);
        brand.setBrandName(updated.getBrandName());
        return deviceBrandRepository.save(brand);
    }

    public DeviceBrand deactivateBrand(Long id) {
        DeviceBrand brand = getBrandById(id);
        brand.setIsActive(false);
        return deviceBrandRepository.save(brand);
    }
}
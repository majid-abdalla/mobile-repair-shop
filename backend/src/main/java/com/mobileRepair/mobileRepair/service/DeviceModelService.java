package com.mobileRepair.mobileRepair.service;

import com.mobileRepair.mobileRepair.entity.DeviceModel;
import com.mobileRepair.mobileRepair.repository.DeviceModelRepository;
import com.mobileRepair.mobileRepair.repository.DeviceBrandRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class DeviceModelService {

    private final DeviceModelRepository deviceModelRepository;
    private final DeviceBrandRepository deviceBrandRepository;

    public DeviceModelService(DeviceModelRepository deviceModelRepository,
                              DeviceBrandRepository deviceBrandRepository) {
        this.deviceModelRepository = deviceModelRepository;
        this.deviceBrandRepository = deviceBrandRepository;
    }

    public List<DeviceModel> getAllModels() {
        return deviceModelRepository.findAll();
    }

    public DeviceModel getModelById(Long id) {
        return deviceModelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Model not found"));
    }

    public DeviceModel createModel(DeviceModel model) {
        return deviceModelRepository.save(model);
    }

    public DeviceModel updateModel(Long id, DeviceModel updated) {
        DeviceModel model = getModelById(id);
        model.setModelName(updated.getModelName());
        model.setBrand(updated.getBrand());
        return deviceModelRepository.save(model);
    }

    public DeviceModel deactivateModel(Long id) {
        DeviceModel model = getModelById(id);
        model.setIsActive(false);
        return deviceModelRepository.save(model);
    }
}
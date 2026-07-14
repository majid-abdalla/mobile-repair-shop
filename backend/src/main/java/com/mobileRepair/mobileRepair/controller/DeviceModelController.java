package com.mobileRepair.mobileRepair.controller;

import com.mobileRepair.mobileRepair.entity.DeviceBrand;
import com.mobileRepair.mobileRepair.entity.DeviceModel;
import com.mobileRepair.mobileRepair.repository.DeviceBrandRepository;
import com.mobileRepair.mobileRepair.service.DeviceModelService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/devicemodel")
public class DeviceModelController {

    private final DeviceModelService deviceModelService;
    private final DeviceBrandRepository deviceBrandRepository;

    public DeviceModelController(DeviceModelService deviceModelService,
                                 DeviceBrandRepository deviceBrandRepository) {
        this.deviceModelService = deviceModelService;
        this.deviceBrandRepository = deviceBrandRepository;
    }

    @GetMapping
    public ResponseEntity<List<DeviceModel>> getAllModels() {
        return ResponseEntity.ok(deviceModelService.getAllModels());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DeviceModel> getModelById(@PathVariable Long id) {
        return ResponseEntity.ok(deviceModelService.getModelById(id));
    }

    @PostMapping
    public ResponseEntity<?> createModel(@RequestBody Map<String, Object> request) {
        String modelName = (String) request.get("modelName");

        DeviceBrand brand = null;

        if (request.get("brandId") != null) {
            Long brandId = Long.valueOf(request.get("brandId").toString());
            brand = deviceBrandRepository.findById(brandId)
                    .orElseThrow(() -> new RuntimeException("Brand not found"));
        } else if (request.get("brand") != null) {
            String brandName = (String) request.get("brand");
            brand = deviceBrandRepository.findByBrandName(brandName)
                    .orElseThrow(() -> new RuntimeException(
                            "Brand not found: " + brandName));
        } else {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Brand is required"));
        }

        DeviceModel model = new DeviceModel();
        model.setModelName(modelName);
        model.setBrand(brand);
        model.setIsActive(true);

        return ResponseEntity.ok(deviceModelService.createModel(model));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateModel(@PathVariable Long id,
                                         @RequestBody Map<String, Object> request) {
        String modelName = (String) request.get("modelName");

        DeviceBrand brand = null;

        if (request.get("brandId") != null) {
            Long brandId = Long.valueOf(request.get("brandId").toString());
            brand = deviceBrandRepository.findById(brandId)
                    .orElseThrow(() -> new RuntimeException("Brand not found"));
        } else if (request.get("brand") != null) {
            String brandName = (String) request.get("brand");
            brand = deviceBrandRepository.findByBrandName(brandName)
                    .orElseThrow(() -> new RuntimeException(
                            "Brand not found: " + brandName));
        } else {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Brand is required"));
        }

        DeviceModel updated = new DeviceModel();
        updated.setModelName(modelName);
        updated.setBrand(brand);

        return ResponseEntity.ok(deviceModelService.updateModel(id, updated));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<DeviceModel> updateStatus(
            @PathVariable Long id,
            @RequestParam boolean isActive) {
        return ResponseEntity.ok(deviceModelService.deactivateModel(id));
    }
}
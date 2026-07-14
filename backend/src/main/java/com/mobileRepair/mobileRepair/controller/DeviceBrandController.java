package com.mobileRepair.mobileRepair.controller;

import com.mobileRepair.mobileRepair.entity.DeviceBrand;
import com.mobileRepair.mobileRepair.service.DeviceBrandService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/devicebrand")
public class DeviceBrandController {

    private final DeviceBrandService deviceBrandService;

    public DeviceBrandController(DeviceBrandService deviceBrandService) {
        this.deviceBrandService = deviceBrandService;
    }

    @GetMapping
    public ResponseEntity<List<DeviceBrand>> getAllBrands() {
        return ResponseEntity.ok(deviceBrandService.getAllBrands());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DeviceBrand> getBrandById(@PathVariable Long id) {
        return ResponseEntity.ok(deviceBrandService.getBrandById(id));
    }

    @PostMapping
    public ResponseEntity<DeviceBrand> createBrand(@RequestBody DeviceBrand brand) {
        return ResponseEntity.ok(deviceBrandService.createBrand(brand));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DeviceBrand> updateBrand(@PathVariable Long id,
                                                   @RequestBody DeviceBrand brand) {
        return ResponseEntity.ok(deviceBrandService.updateBrand(id, brand));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<DeviceBrand> updateStatus(@PathVariable Long id,
                                                    @RequestParam boolean isActive) {
        return ResponseEntity.ok(deviceBrandService.deactivateBrand(id));
    }
}
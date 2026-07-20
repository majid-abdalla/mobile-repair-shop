package groupd.backend.Controllers;

import groupd.backend.Dto.response.ApiResponse;
import groupd.backend.Entities.DeviceBrand;
import groupd.backend.Services.DeviceBrandService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/device-brands")
@RequiredArgsConstructor
public class DeviceBrandController {

    private final DeviceBrandService deviceBrandService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DeviceBrand>> createBrand(@RequestBody DeviceBrand deviceBrand) {
        DeviceBrand brand = deviceBrandService.createBrand(deviceBrand);
        ApiResponse<DeviceBrand> response =
                new ApiResponse<>(true, "Device brand created successfully", brand);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<DeviceBrand>>> getAllBrands() {
        List<DeviceBrand> brands = deviceBrandService.findAllBrands();
        ApiResponse<List<DeviceBrand>> response =
                new ApiResponse<>(true, "Device brands retrieved successfully", brands);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DeviceBrand>> getBrandById(@PathVariable Long id) {
        DeviceBrand brand = deviceBrandService.findBrandById(id);
        ApiResponse<DeviceBrand> response =
                new ApiResponse<>(true, "Device brand retrieved successfully", brand);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DeviceBrand>> updateBrand(
            @PathVariable Long id,
            @RequestBody DeviceBrand deviceBrand) {

        DeviceBrand brand = deviceBrandService.updateBrand(id, deviceBrand);

        ApiResponse<DeviceBrand> response =
                new ApiResponse<>(true, "Device brand updated successfully", brand);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteBrand(@PathVariable Long id) {

        deviceBrandService.deleteBrand(id);

        ApiResponse<Void> response =
                new ApiResponse<>(true, "Device brand deleted successfully", null);

        return ResponseEntity.ok(response);
    }
}
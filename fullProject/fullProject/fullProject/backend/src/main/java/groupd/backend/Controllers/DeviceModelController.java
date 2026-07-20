package groupd.backend.Controllers;

import groupd.backend.Dto.response.ApiResponse;
import groupd.backend.Entities.DeviceModel;
import groupd.backend.Services.DeviceModelService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/device-models")
@RequiredArgsConstructor
public class DeviceModelController {

    private final DeviceModelService deviceModelService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DeviceModel>> createModel(@RequestBody DeviceModel deviceModel) {

        DeviceModel model = deviceModelService.createModel(deviceModel);

        ApiResponse<DeviceModel> response =
                new ApiResponse<>(true, "Device model created successfully", model);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<DeviceModel>>> getAllModels() {

        List<DeviceModel> models = deviceModelService.findAllModels();

        ApiResponse<List<DeviceModel>> response =
                new ApiResponse<>(true, "Device models retrieved successfully", models);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DeviceModel>> getModelById(@PathVariable Long id) {

        DeviceModel model = deviceModelService.findModelById(id);

        ApiResponse<DeviceModel> response =
                new ApiResponse<>(true, "Device model retrieved successfully", model);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/brand/{brandId}")
    public ResponseEntity<ApiResponse<List<DeviceModel>>> getModelsByBrand(@PathVariable Long brandId) {

        List<DeviceModel> models = deviceModelService.findModelsByBrand(brandId);

        ApiResponse<List<DeviceModel>> response =
                new ApiResponse<>(true, "Device models retrieved successfully", models);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DeviceModel>> updateModel(
            @PathVariable Long id,
            @RequestBody DeviceModel deviceModel) {

        DeviceModel model = deviceModelService.updateModel(id, deviceModel);

        ApiResponse<DeviceModel> response =
                new ApiResponse<>(true, "Device model updated successfully", model);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteModel(@PathVariable Long id) {

        deviceModelService.deleteModel(id);

        ApiResponse<Void> response =
                new ApiResponse<>(true, "Device model deleted successfully", null);

        return ResponseEntity.ok(response);
    }
}
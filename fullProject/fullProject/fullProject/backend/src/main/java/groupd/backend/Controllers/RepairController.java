package groupd.backend.Controllers;

import groupd.backend.Dto.response.ApiResponse;
import groupd.backend.Entities.Repair;
import groupd.backend.Services.RepairService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/repairs")
@RequiredArgsConstructor
public class RepairController {

    private final RepairService repairService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<ApiResponse<Repair>> createRepair(@RequestBody Repair repair) {

        Repair newRepair = repairService.createRepair(repair);

        ApiResponse<Repair> response =
                new ApiResponse<>(true, "Repair created successfully", newRepair);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<ApiResponse<List<Repair>>> getAllRepairs() {

        List<Repair> repairs = repairService.findAllRepairs();

        ApiResponse<List<Repair>> response =
                new ApiResponse<>(true, "Repairs retrieved successfully", repairs);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<ApiResponse<Repair>> getRepairById(@PathVariable Long id) {

        Repair repair = repairService.findRepairById(id);

        ApiResponse<Repair> response =
                new ApiResponse<>(true, "Repair retrieved successfully", repair);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<ApiResponse<List<Repair>>> getRepairsByCustomer(@PathVariable Long customerId) {

        List<Repair> repairs = repairService.findRepairsByCustomer(customerId);

        ApiResponse<List<Repair>> response =
                new ApiResponse<>(true, "Customer repairs retrieved successfully", repairs);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<ApiResponse<Repair>> updateRepair(
            @PathVariable Long id,
            @RequestBody Repair repair) {

        Repair updatedRepair = repairService.updateRepair(id, repair);

        ApiResponse<Repair> response =
                new ApiResponse<>(true, "Repair updated successfully", updatedRepair);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<ApiResponse<Void>> deleteRepair(@PathVariable Long id) {

        repairService.deleteRepair(id);

        ApiResponse<Void> response =
                new ApiResponse<>(true, "Repair deleted successfully", null);

        return ResponseEntity.ok(response);
    }
}
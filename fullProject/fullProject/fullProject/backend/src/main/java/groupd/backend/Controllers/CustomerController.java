package groupd.backend.Controllers;

import groupd.backend.Dto.response.ApiResponse;
import groupd.backend.Entities.Customer;
import groupd.backend.Services.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Customer>> createCustomer(@RequestBody Customer customer) {

        Customer newCustomer = customerService.createCustomer(customer);

        ApiResponse<Customer> response =
                new ApiResponse<>(true, "Customer created successfully", newCustomer);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Customer>>> getAllCustomers() {

        List<Customer> customers = customerService.findAllCustomers();

        ApiResponse<List<Customer>> response =
                new ApiResponse<>(true, "Customers retrieved successfully", customers);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Customer>> getCustomerById(@PathVariable Long id) {

        Customer customer = customerService.findCustomerById(id);

        ApiResponse<Customer> response =
                new ApiResponse<>(true, "Customer retrieved successfully", customer);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Customer>> updateCustomer(
            @PathVariable Long id,
            @RequestBody Customer customer) {

        Customer updatedCustomer = customerService.updateCustomer(id, customer);

        ApiResponse<Customer> response =
                new ApiResponse<>(true, "Customer updated successfully", updatedCustomer);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteCustomer(@PathVariable Long id) {

        customerService.deleteCustomer(id);

        ApiResponse<Void> response =
                new ApiResponse<>(true, "Customer deleted successfully", null);

        return ResponseEntity.ok(response);
    }
}
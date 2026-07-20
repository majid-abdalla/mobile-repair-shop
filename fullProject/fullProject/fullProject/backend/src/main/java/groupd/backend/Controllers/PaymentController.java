package groupd.backend.Controllers;

import groupd.backend.Dto.response.ApiResponse;
import groupd.backend.Entities.Payment;
import groupd.backend.Services.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Payment>> createPayment(@RequestBody Payment payment) {

        Payment newPayment = paymentService.createPayment(payment);

        ApiResponse<Payment> response =
                new ApiResponse<>(true, "Payment created successfully", newPayment);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Payment>>> getAllPayments() {

        List<Payment> payments = paymentService.findAllPayments();

        ApiResponse<List<Payment>> response =
                new ApiResponse<>(true, "Payments retrieved successfully", payments);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Payment>> getPaymentById(@PathVariable Long id) {

        Payment payment = paymentService.findPaymentById(id);

        ApiResponse<Payment> response =
                new ApiResponse<>(true, "Payment retrieved successfully", payment);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Payment>> updatePayment(
            @PathVariable Long id,
            @RequestBody Payment payment) {

        Payment updatedPayment = paymentService.updatePayment(id, payment);

        ApiResponse<Payment> response =
                new ApiResponse<>(true, "Payment updated successfully", updatedPayment);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePayment(@PathVariable Long id) {

        paymentService.deletePayment(id);

        ApiResponse<Void> response =
                new ApiResponse<>(true, "Payment deleted successfully", null);

        return ResponseEntity.ok(response);
    }
}
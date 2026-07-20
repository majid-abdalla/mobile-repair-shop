package groupd.backend.Services;

import groupd.backend.Entities.Payment;
import groupd.backend.Entities.Repair;
import groupd.backend.Exceptions.ResourceNotFoundException;
import groupd.backend.Repositories.PaymentRepository;
import groupd.backend.Repositories.RepairRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final RepairRepository repairRepository;

    public List<Payment> findAllPayments() {
        return paymentRepository.findAll();
    }

    public Payment findPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
    }

    public Payment createPayment(Payment payment) {

        Repair repair = repairRepository.findById(payment.getRepair().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Repair not found"));

        payment.setRepair(repair);

        return paymentRepository.save(payment);
    }

    public Payment updatePayment(Long id, Payment updatedPayment) {

        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        Repair repair = repairRepository.findById(updatedPayment.getRepair().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Repair not found"));

        payment.setAmount(updatedPayment.getAmount());
        payment.setPaymentDate(updatedPayment.getPaymentDate());
        payment.setPaymentMethod(updatedPayment.getPaymentMethod());
        payment.setPaymentStatus(updatedPayment.getPaymentStatus());
        payment.setRepair(repair);

        return paymentRepository.save(payment);
    }

    public void deletePayment(Long id) {

        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        paymentRepository.delete(payment);
    }
}
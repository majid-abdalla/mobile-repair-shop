package groupd.backend.Entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import groupd.backend.Enums.RepairStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "repairs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Repair {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 500)
    private String issueDescription;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RepairStatus repairStatus;

    @Column(nullable = false)
    private LocalDate receivedDate;

    private LocalDate expectedDate;

    private LocalDate completedDate;

    @Column(nullable = false)
    private Double estimatedCost;

    // ============================
    // Relationships
    // ============================

    // Many Repairs -> One Customer
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    // Many Repairs -> One Device Model
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "device_model_id", nullable = false)
    private DeviceModel deviceModel;

    // Many Repairs -> One Technician(User)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "technician_id", nullable = false)
    private User technician;

    // One Repair -> One Payment
    @OneToOne(mappedBy = "repair", cascade = CascadeType.ALL)
    @JsonIgnore
    private Payment payment;
}
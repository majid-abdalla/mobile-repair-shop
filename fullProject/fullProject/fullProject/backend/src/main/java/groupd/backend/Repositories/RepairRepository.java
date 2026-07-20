package groupd.backend.Repositories;

import groupd.backend.Entities.Customer;
import groupd.backend.Entities.DeviceModel;
import groupd.backend.Entities.Repair;
import groupd.backend.Entities.Repair;
import groupd.backend.Entities.User;
import groupd.backend.Enums.RepairStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RepairRepository extends JpaRepository<Repair, Long> {

    List<Repair> findByCustomer(Customer customer);

    List<Repair> findByCustomerId(Long customerId);

    List<Repair> findByDeviceModel(DeviceModel deviceModel);

    List<Repair> findByDeviceModelId(Long deviceModelId);

    List<Repair> findByTechnician(User technician);

    List<Repair> findByTechnicianId(Long technicianId);

    List<Repair> findByRepairStatus(RepairStatus repairStatus);
}
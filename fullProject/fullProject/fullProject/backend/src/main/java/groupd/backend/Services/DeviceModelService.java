package groupd.backend.Services;

import groupd.backend.Entities.DeviceBrand;
import groupd.backend.Entities.DeviceModel;
import groupd.backend.Exceptions.ResourceNotFoundException;
import groupd.backend.Repositories.DeviceBrandRepository;
import groupd.backend.Repositories.DeviceModelRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DeviceModelService {

    private final DeviceModelRepository deviceModelRepository;
    private final DeviceBrandRepository deviceBrandRepository;

    public List<DeviceModel> findAllModels() {
        return deviceModelRepository.findAll();
    }

    public List<DeviceModel> findModelsByBrand(Long brandId) {

        deviceBrandRepository.findById(brandId)
                .orElseThrow(() -> new ResourceNotFoundException("Device Brand not found"));

        return deviceModelRepository.findByBrandId(brandId);
    }

    public DeviceModel findModelById(Long id) {
        return deviceModelRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Device Model not found"));
    }

    public DeviceModel createModel(DeviceModel deviceModel) {

        Long brandId = deviceModel.getBrand().getId();

        DeviceBrand brand = deviceBrandRepository.findById(brandId)
                .orElseThrow(() -> new ResourceNotFoundException("Device Brand not found"));

        if (deviceModelRepository.existsByModelNameAndBrandId(deviceModel.getModelName(), brandId)) {
            throw new RuntimeException("Model already exists in this brand");
        }

        deviceModel.setBrand(brand);

        return deviceModelRepository.save(deviceModel);
    }

    public DeviceModel updateModel(Long id, DeviceModel updatedModel) {

        DeviceModel model = deviceModelRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Device Model not found"));

        DeviceBrand brand = deviceBrandRepository.findById(updatedModel.getBrand().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Device Brand not found"));

        model.setModelName(updatedModel.getModelName());
        model.setBrand(brand);

        return deviceModelRepository.save(model);
    }

    public void deleteModel(Long id) {

        DeviceModel model = deviceModelRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Device Model not found"));

        deviceModelRepository.delete(model);
    }
}
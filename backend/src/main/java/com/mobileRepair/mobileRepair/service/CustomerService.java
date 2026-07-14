package com.mobileRepair.mobileRepair.service;

import com.mobileRepair.mobileRepair.entity.Customer;
import com.mobileRepair.mobileRepair.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found"));
    }

    public Customer createCustomer(Customer customer) {
        return customerRepository.save(customer);
    }

    public Customer updateCustomer(Long id, Customer updated) {
        Customer customer = getCustomerById(id);
        customer.setFullName(updated.getFullName());
        customer.setPhone(updated.getPhone());
        customer.setEmail(updated.getEmail());
        customer.setAddress(updated.getAddress());
        return customerRepository.save(customer);
    }

    public Customer deactivateCustomer(Long id) {
        Customer customer = getCustomerById(id);
        customer.setIsActive(false);
        return customerRepository.save(customer);
    }

    public Customer activateCustomer(Long id) {
        Customer customer = getCustomerById(id);
        customer.setIsActive(true);
        return customerRepository.save(customer);
    }
}
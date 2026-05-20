package cps.controller;

import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import cps.entities.AdminsEO;
import cps.entities.CustomerEO;
import cps.entities.HospitalEO;
import cps.entities.InsurersEO;
import cps.entities.LoginEO;
import cps.entities.VerifierEO;
import cps.services.impl.AdminServiceImpl;
import cps.services.impl.CustomerServicesImpl;
import cps.services.impl.HospitalServicesImpl;
import cps.services.impl.InsurerServiceImpl;
import cps.services.impl.VerifierServiceImpl;
import reactor.core.publisher.Mono;


@RestController
@RequestMapping("/api/login")
public class LoginController {

	@Autowired
	private AdminServiceImpl adminServiceImplRef;

	@Autowired
	private CustomerServicesImpl customerServicesImplRef;

	@Autowired
	private HospitalServicesImpl hospitalServicesImplRef;

	@Autowired
	private InsurerServiceImpl insurerServiceImplRef;

	@Autowired
	private VerifierServiceImpl verifierServiceImplRef;

	@PostMapping
    public Mono<ResponseEntity<Object>> login(@RequestBody LoginEO loginRequest) {
        String email = loginRequest.getEmail();
        String password = loginRequest.getPassword();

        if (email.contains(".admin")) {
            return adminServiceImplRef.getAdminByEmail(email)
                .filter(admin -> admin.getPassword().equals(password)) 
                .map(admin -> ResponseEntity.ok((Object) admin))
                .defaultIfEmpty(ResponseEntity.status(401).body("Invalid credentials"));
        } else if (email.contains(".user")) {
            return customerServicesImplRef.getCustomerByEmail(email)
                .filter(customer -> customer.getPassword().equals(password)) 
                .map(customer -> ResponseEntity.ok((Object) customer))
                .defaultIfEmpty(ResponseEntity.status(401).body("Invalid credentials"));
        } else if (email.contains(".ver")) {
            return verifierServiceImplRef.getVerifierByEmail(email)
                .filter(verifier -> verifier.getPassword().equals(password))
                .map(verifier -> ResponseEntity.ok((Object) verifier))
                .defaultIfEmpty(ResponseEntity.status(401).body("Invalid credentials"));
        } else if (email.contains(".ins")) {
            return insurerServiceImplRef.getInsurerByEmail(email)
                .filter(insurer -> insurer.getPassword().equals(password)) 
                .map(insurer -> ResponseEntity.ok((Object) insurer))
                .defaultIfEmpty(ResponseEntity.status(401).body("Invalid credentials"));
        } else if (email.contains(".htl")) {
            return hospitalServicesImplRef.getHospitalByEmail(email)
                .filter(hospital -> hospital.getPassword().equals(password)) 
                .map(hospital -> ResponseEntity.ok((Object) hospital))
                .defaultIfEmpty(ResponseEntity.status(401).body("Invalid credentials"));
        } else {
            return Mono.just(ResponseEntity.badRequest().body("Invalid email format for role detection."));
        }
	}
	
	@GetMapping("/Admin/{id}")
	public Mono<ResponseEntity<AdminsEO>> getAdminById(@PathVariable String id){
		ObjectId objectId = new ObjectId(id);
		return adminServiceImplRef.getAdminById(objectId)
				.map(ResponseEntity::ok)
		        .defaultIfEmpty(ResponseEntity.notFound().build());
	}
	
	@GetMapping("/Customer/{id}")
	public Mono<ResponseEntity<CustomerEO>> getCustomerById(@PathVariable String id){
		ObjectId objectId = new ObjectId(id);
		return customerServicesImplRef.getCustomerById(objectId)
				.map(ResponseEntity::ok)
		        .defaultIfEmpty(ResponseEntity.notFound().build());
	}
	
	@GetMapping("/Hospital/{id}")
	public Mono<ResponseEntity<HospitalEO>> getHospitalById(@PathVariable String id){
		ObjectId objectId = new ObjectId(id);
		return hospitalServicesImplRef.getHospitalById(objectId)
				.map(ResponseEntity::ok)
		        .defaultIfEmpty(ResponseEntity.notFound().build());
	}
	
	@GetMapping("/Insurer/{id}")
	public Mono<ResponseEntity<InsurersEO>> getInsurerById(@PathVariable String id){
		ObjectId objectId = new ObjectId(id);
		return insurerServiceImplRef.getInsurerById(objectId)
				.map(ResponseEntity::ok)
		        .defaultIfEmpty(ResponseEntity.notFound().build());
	}
	
	@GetMapping("/Verifier/{id}")
	public Mono<ResponseEntity<VerifierEO>> getVerifierById(@PathVariable String id){
		ObjectId objectId = new ObjectId(id);
		return verifierServiceImplRef.getVerifierById(objectId)
				.map(ResponseEntity::ok)
		        .defaultIfEmpty(ResponseEntity.notFound().build());
	}
	
}
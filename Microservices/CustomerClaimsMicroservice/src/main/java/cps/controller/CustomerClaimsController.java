package cps.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.mongodb.client.result.UpdateResult;

import cps.entities.CustomerClaimsEO;
import cps.entities.PolicyEO;
import cps.services.CustomerClaimsServices;
import cps.services.impl.PolicyServicesImpl;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/customer/claims")
public class CustomerClaimsController {

	@Autowired
	private PolicyServicesImpl policyServicesImplRef;

	@Autowired
	private CustomerClaimsServices customerClaimsServicesRef;

	@GetMapping
	public Flux<ResponseEntity<CustomerClaimsEO>> getClaims(
			@RequestParam(value = "InsurerId", required = false) String insurerId,
			@RequestParam(value = "CustomerId", required = false) String customerId,
			@RequestParam(value = "CustomerStatus", required = false) String customerStatus) {
		if ("null".equals(insurerId)) {
			return customerClaimsServicesRef.getAllClaimWithNoInsurer()
					.map(ResponseEntity::ok)
					.defaultIfEmpty(ResponseEntity.notFound().build());
		} else if (insurerId != null) {
			return customerClaimsServicesRef.getAllClaimByInsurerId(insurerId)
					.map(ResponseEntity::ok)
					.defaultIfEmpty(ResponseEntity.notFound().build());
		}else if(customerId != null && customerStatus != null) {
			return customerClaimsServicesRef.getClaimByCustomerIdAndStatus(customerId, customerStatus)
					.map(ResponseEntity::ok)
					.defaultIfEmpty(ResponseEntity.notFound().build());
		}else if(customerId != null) {
			return customerClaimsServicesRef.getClaimByCustomerId(customerId)
					.map(ResponseEntity::ok)
					.defaultIfEmpty(ResponseEntity.notFound().build());
		}
		return customerClaimsServicesRef.getAll()
				.map(ResponseEntity::ok)
				.defaultIfEmpty(ResponseEntity.notFound().build());
	}
	
	@GetMapping("/track")
	public Flux<ResponseEntity<CustomerClaimsEO>> getRaisedClaims(@RequestParam(value = "CustomerId", required = false) String customerId){
		return customerClaimsServicesRef.getAllRaisedClaimsByCustomerId(customerId)
				.map(ResponseEntity::ok)
				.defaultIfEmpty(ResponseEntity.notFound().build());
	}

	@GetMapping("/{id}")
	public Mono<ResponseEntity<CustomerClaimsEO>> getOneClaim(@PathVariable String id) {
		ObjectId objectId = new ObjectId(id);
		return customerClaimsServicesRef.getOne(objectId).map(ResponseEntity::ok)
				.defaultIfEmpty(ResponseEntity.notFound().build());
	}
	
	@GetMapping("/no-insurer")
	public Flux<ResponseEntity<CustomerClaimsEO>> getAllClaimWithNoInsurerAndClaimType(@RequestParam(value = "ClaimType", required = false) String claimTypeId) {
		return customerClaimsServicesRef.getAllClaimWithNoInsurerAndClaimType(claimTypeId)
				.map(ResponseEntity::ok)
				.defaultIfEmpty(ResponseEntity.notFound().build());	
	}

	@PostMapping
	public ResponseEntity<CustomerClaimsEO> addNewClaim(@RequestBody CustomerClaimsEO customerClaimsEO) {
		CustomerClaimsEO customerClaim = customerClaimsServicesRef.addNewCustomerClaim(customerClaimsEO);

		if (customerClaim != null) {

			return new ResponseEntity<>(customerClaim, HttpStatus.OK);
		} else {
			return new ResponseEntity<>(HttpStatus.NOT_FOUND);
		}
	}

	@PutMapping("/{id}")
	public Mono<ResponseEntity<UpdateResult>> updateCustomerStatus(@PathVariable String id,
			@RequestBody CustomerClaimsEO customerClaimsEO) {
		System.out.println("---function called");
		ObjectId objectId = new ObjectId(id);
		return customerClaimsServicesRef.updateCustomerClaim(objectId, customerClaimsEO).map(ResponseEntity::ok)
				.defaultIfEmpty(ResponseEntity.notFound().build());
	}

	@GetMapping("/policies")
	public Mono<ResponseEntity<List<PolicyEO>>> getPoliciesByIds(@RequestParam("ids") List<String> ids) {
		if (ids == null || ids.isEmpty()) {
			return Mono.just(ResponseEntity.badRequest().body(List.of()));
		}

		List<ObjectId> validObjectIds = ids.stream().filter(ObjectId::isValid).map(ObjectId::new)
				.collect(Collectors.toList());

		List<String> invalidIdStrings = ids.stream().filter(id -> !ObjectId.isValid(id)).collect(Collectors.toList());

		if (validObjectIds.isEmpty() && !invalidIdStrings.isEmpty()) {
			return Mono.just(ResponseEntity.badRequest().body(null));
		}

		return policyServicesImplRef.getPoliciesByIds(validObjectIds).collectList().map(foundPolicies -> {
			if (foundPolicies.isEmpty() && invalidIdStrings.isEmpty()) {
				return ResponseEntity.status(HttpStatus.NOT_FOUND).body(foundPolicies);
			} else if (!invalidIdStrings.isEmpty()) {
				return ResponseEntity.ok().header("X-Warning-Invalid-Ids", String.join(",", invalidIdStrings))
						.body(foundPolicies);
			} else {
				return ResponseEntity.ok(foundPolicies);
			}
		}).defaultIfEmpty(ResponseEntity.status(HttpStatus.NOT_FOUND).body(List.of()));
	}

}

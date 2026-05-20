package cps.services;

import org.bson.types.ObjectId;

import com.mongodb.client.result.UpdateResult;

import cps.entities.CustomerClaimsEO;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface CustomerClaimsServices {
	
	public CustomerClaimsEO addNewCustomerClaim(CustomerClaimsEO customerClaimsEO);
	
	public Flux<CustomerClaimsEO> getAll();
	
	public Mono<CustomerClaimsEO> getOne(ObjectId id);
	
	public Flux<CustomerClaimsEO> getClaimByCustomerId(String id);
	
	public Flux<CustomerClaimsEO> getClaimByCustomerIdAndStatus(String id, String customerStatus);

	public Mono<UpdateResult> updateCustomerClaim(ObjectId id, CustomerClaimsEO customerClaimsEO);
	
	public Flux<CustomerClaimsEO> getAllClaimByInsurerId(String insurerId);
	
	public Flux<CustomerClaimsEO> getAllClaimWithNoInsurer();

	public Flux<CustomerClaimsEO> getAllRaisedClaimsByCustomerId(String id);

	public Flux<CustomerClaimsEO> getAllClaimWithNoInsurerAndClaimType(String claimTypeId);
}

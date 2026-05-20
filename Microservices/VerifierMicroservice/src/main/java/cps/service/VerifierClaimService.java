package cps.service;

import cps.entities.CustomerClaimEO;
import cps.entities.HospitalClaimEO;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;

import org.bson.types.ObjectId;

import com.mongodb.client.result.UpdateResult;

public interface VerifierClaimService {

	 
    List<HospitalClaimEO> getHospitalClaimsByVerifier(String verifierId);
 
//    List<CustomerClaimEO> getCustomerClaimsByVerifier(String verifierId);
    
    public Flux<CustomerClaimEO> getCustomerClaimsByVerifier(String verifierId);
 
    public Mono<UpdateResult> updateHospitalClaim(ObjectId claimId, HospitalClaimEO hospitalClaimEO);
 
    public Mono<UpdateResult> updateCustomerClaim(ObjectId claimId, CustomerClaimEO customerClaimEO);
}

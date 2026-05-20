package cps.service;

import cps.entities.HospitalClaim;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Optional;

import org.bson.types.ObjectId;

import com.mongodb.client.result.UpdateResult;

public interface HospitalClaimService {

    List<HospitalClaim> getAllClaims();

    Optional<HospitalClaim> getClaimById(String id);

    HospitalClaim createClaim(HospitalClaim claim);

    public Mono<UpdateResult> updateClaim(ObjectId id, HospitalClaim claimDetails);

    boolean deleteClaim(String id);
   
    List<HospitalClaim> getClaimsWhereInsurerIdIsNull();

	public Flux<HospitalClaim> getClaimByInsurerId(String id);

	public Flux<HospitalClaim> getPreAuthInitiatedClaims(String hospitalId);

	public Flux<HospitalClaim> getAdmittedCustomersClaims(String hospitalId);

	public Flux<HospitalClaim> getTrackingClaimsByHospitalId(String id);

}

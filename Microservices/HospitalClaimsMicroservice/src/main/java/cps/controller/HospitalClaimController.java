package cps.controller;

import java.util.List;
import java.util.Optional;

import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.mongodb.client.result.UpdateResult;

import cps.entities.HospitalClaim;
import cps.service.HospitalClaimService;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/hospital")
public class HospitalClaimController {

    @Autowired
    private HospitalClaimService hospitalClaimService;

    // Get all claims
    @GetMapping("/claims")
    public List<HospitalClaim> getAllClaims() {
        return hospitalClaimService.getAllClaims();
    }

    // Get claim by _id
    @GetMapping("/claims/{id}")
    public ResponseEntity<HospitalClaim> getClaimById(@PathVariable String id) {
        Optional<HospitalClaim> claimOpt = hospitalClaimService.getClaimById(id);
        return claimOpt.map(ResponseEntity::ok)
                       .orElse(ResponseEntity.notFound().build());
    }

    // Create claim
    @PostMapping("/claims")
    public ResponseEntity<HospitalClaim> createClaim(@RequestBody HospitalClaim claim) {
        HospitalClaim created = hospitalClaimService.createClaim(claim);
        return ResponseEntity.ok(created);
    }

    // Update claim
    @PutMapping("/claims/{id}")
    public Mono<ResponseEntity<UpdateResult>> updateClaim(
    		@PathVariable String id,
            @RequestBody HospitalClaim claim) {
    	ObjectId objectId = new ObjectId(id);
        return hospitalClaimService.updateClaim(objectId, claim).map(ResponseEntity::ok)
				.defaultIfEmpty(ResponseEntity.notFound().build());
    }

    // Delete claim
    @DeleteMapping("/claims/{id}")
    public ResponseEntity<Void> deleteClaim(@PathVariable String id) {
        boolean deleted = hospitalClaimService.deleteClaim(id);
        if (deleted) {
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping("/claims/no-insurer")
    public List<HospitalClaim> getClaimsWithNoInsurer() {
        return hospitalClaimService.getClaimsWhereInsurerIdIsNull();
    }
    
    @GetMapping("/claims/insurer")
    public Flux<HospitalClaim> getClaimByInsurerId(@RequestParam(value = "InsurerId", required = true) String id) {
        return hospitalClaimService.getClaimByInsurerId(id);
    }
    
    @GetMapping("/claims/initiated")
    public Flux<HospitalClaim> getPreAuthInitiatedClaims(@RequestParam(value = "HospitalId", required = true) String hospitalId) {
        return hospitalClaimService.getPreAuthInitiatedClaims(hospitalId);
    }
    
    @GetMapping("/claims/admitted")
    public Flux<HospitalClaim> getAdmittedCustomersClaims(@RequestParam(value = "HospitalId", required = true) String hospitalId) {
        return hospitalClaimService.getAdmittedCustomersClaims(hospitalId);
    }
    
    @GetMapping("/claims/track")
    public Flux<HospitalClaim> getTrackingClaimsByHospitalId(@RequestParam(value = "HospitalId", required = true) String hospitalId) {
        return hospitalClaimService.getTrackingClaimsByHospitalId(hospitalId);
    }
}

package cps.controller;
 
 
import lombok.RequiredArgsConstructor;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
 
import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
 
import com.mongodb.client.result.UpdateResult;
 
import cps.entities.CustomerClaimEO;
import cps.entities.HospitalClaimEO;
import cps.entities.VerifierEO;
import cps.service.VerifierClaimService;
import cps.service.VerifierService;

import java.util.List;
import java.util.Map;
import java.util.Optional;
 
@RestController
@RequestMapping("/api/verifier")
@RequiredArgsConstructor
public class VerifierController {
	
	@Autowired
    private  VerifierClaimService service;
 
   
    @GetMapping("/assigned-hospital-claims/{verifierId}")
    public ResponseEntity<List<HospitalClaimEO>> getHospitalClaims(@PathVariable String verifierId) {
        return ResponseEntity.ok(service.getHospitalClaimsByVerifier(verifierId));
    }
 
 
    @PutMapping("/update-hospital-claim/{claimId}")
    public Mono<ResponseEntity<UpdateResult>> updateHospitalClaim(
            @PathVariable String claimId,
            @RequestBody HospitalClaimEO hospitalClaimEO) {
    	ObjectId objectId = new ObjectId(claimId);
		return service.updateHospitalClaim(objectId, hospitalClaimEO).map(ResponseEntity::ok)
				.defaultIfEmpty(ResponseEntity.notFound().build());
    }
 
 
 
    // ------------------------------------------
    // 🧍 CUSTOMER CLAIMS
    // ------------------------------------------
 
    // GET assigned customer claims for a verifier
    @GetMapping("/assigned-customer-claims/{verifierId}")
    public Flux<ResponseEntity<CustomerClaimEO>> getCustomerClaims(@PathVariable String verifierId) {
        return service.getCustomerClaimsByVerifier(verifierId).map(ResponseEntity::ok)
				.defaultIfEmpty(ResponseEntity.notFound().build());
    }
 
    // PATCH - update verifier fields for customer claim
    @PutMapping("/update-customer-claim/{claimId}")
    public Mono<ResponseEntity<UpdateResult>> updateCustomerClaim(
            @PathVariable String claimId,
            @RequestBody CustomerClaimEO customerClaimEO) {
    	ObjectId objectId = new ObjectId(claimId);
		return service.updateCustomerClaim(objectId, customerClaimEO).map(ResponseEntity::ok)
				.defaultIfEmpty(ResponseEntity.notFound().build());
    }
    
    
    
    
    @Autowired
    private VerifierService verifierService; 
    
    
    @GetMapping("/verifiers")
    public Flux<ResponseEntity<VerifierEO>> getVerfiersByClaimType(@RequestParam(value = "ClaimType", required = true) String claimType){
    	return verifierService.getVerfiersByClaimType(claimType).map(ResponseEntity::ok)
				.defaultIfEmpty(ResponseEntity.notFound().build());
    }

    @GetMapping("/{verifierId}")
    public ResponseEntity<VerifierEO> getVerifierById(@PathVariable String verifierId) {
        try {
            VerifierEO verifier = verifierService.getVerifierById(new ObjectId(verifierId)).orElse(null);
            if (verifier == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(verifier);
        } catch (Exception ex) {
            // Invalid ObjectId format or other problem
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
 // Change only verifier availability (PATCH: best practice, can also use PUT)
    @PatchMapping("/{verifierId}/availability")
    public ResponseEntity<VerifierEO> updateVerifierAvailability(
            @PathVariable String verifierId,
            @RequestBody Map<String, Boolean> body
    ) {
        Boolean newAvailable = body.get("available");
        if (newAvailable == null) {
            return ResponseEntity.badRequest().build();
        }
        Optional<VerifierEO> updated = verifierService.updateVerifierAvailability(new ObjectId(verifierId), newAvailable);
        return updated.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

}
package cps.serviceImpl;

import lombok.RequiredArgsConstructor;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.ReactiveMongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mongodb.client.result.UpdateResult;

import cps.entities.CustomerClaimEO;
import cps.entities.HospitalClaimEO;
import cps.repository.HospitalClaimRepository;
import cps.service.VerifierClaimService;

import java.util.List;
import java.util.Map;

import org.bson.types.ObjectId;

@Service
@RequiredArgsConstructor
public class VerifierClaimServiceImpl implements VerifierClaimService {
	
	@Autowired ReactiveMongoTemplate reactiveMongoTemplate;
	
	@Autowired
    private  HospitalClaimRepository hospitalClaimRepo;
	
 
    @Override
    public List<HospitalClaimEO> getHospitalClaimsByVerifier(String verifierId) {
        return hospitalClaimRepo.findByVerifierAssignedAndVerifierId(true, verifierId);
    }
    
    
    
//    @Override
//    public List<CustomerClaimEO> getCustomerClaimsByVerifier(String verifierId) {
//        return customerClaimRepo.findByVerifierAssignedAndVerifierId(true, verifierId);
//    }
    
    
    @Override
    public Flux<CustomerClaimEO> getCustomerClaimsByVerifier(String verifierId) {
    	Query query = new Query(Criteria.where("verifierId").is(verifierId));
        return reactiveMongoTemplate.find(query, CustomerClaimEO.class);
    }
 
	@Override
	public Mono<UpdateResult> updateHospitalClaim(ObjectId claimId, HospitalClaimEO hospitalClaimEO) {
		Query query = new Query(Criteria.where("_id").is(claimId));
		Update update = new Update();
 
		@SuppressWarnings("unchecked")
		Map<String, Object> map = new ObjectMapper().convertValue(hospitalClaimEO, Map.class);
		map.forEach((key, value) -> {
			if (value != null && !key.equals("_id")) {
				update.set(key, value);
			}
		});
 
		Mono<UpdateResult> result = reactiveMongoTemplate.update(HospitalClaimEO.class).matching(query).apply(update)
				.upsert();
 
		return result;
	}
 
	@Override
	public Mono<UpdateResult> updateCustomerClaim(ObjectId claimId, CustomerClaimEO customerClaimEO) {
		Query query = new Query(Criteria.where("_id").is(claimId));
		Update update = new Update();
 
		@SuppressWarnings("unchecked")
		Map<String, Object> map = new ObjectMapper().convertValue(customerClaimEO, Map.class);
		map.forEach((key, value) -> {
			if (value != null && !key.equals("_id")) {
				update.set(key, value);
			}
		});
 
		Mono<UpdateResult> result = reactiveMongoTemplate.update(CustomerClaimEO.class).matching(query).apply(update)
				.upsert();
 
		return result;
	}
}
//	@Autowired
//    private  HospitalClaimRepository hospitalClaimRepo;
//	@Autowired
//    private  CustomerClaimRepository customerClaimRepo;
//
//    @Override
//    public List<HospitalClaimEO> getHospitalClaimsByVerifier(String verifierId) {
//        return hospitalClaimRepo.findByVerifierAssignedAndVerifierId(true, verifierId);
//    }
//
//    @Override
//    public List<CustomerClaimEO> getCustomerClaimsByVerifier(String verifierId) {
//        return customerClaimRepo.findByVerifierAssignedAndVerifierId(true, verifierId);
//    }
//
//    @Override
//    public HospitalClaimEO updateHospitalClaim(String claimId, String verifierComments, String verifierStatus, List<VerifierDocument> documents) {
//
//        ObjectId objId;
//        try {
//            objId = new ObjectId(claimId);
//        } catch (IllegalArgumentException e) {
//            throw new RuntimeException("Invalid ObjectId format for claimId: " + claimId);
//        }
//
//        Optional<HospitalClaimEO> optional = hospitalClaimRepo.findById(objId);
//        if (optional.isEmpty()) {
//            throw new RuntimeException("Hospital Claim not found for id: " + claimId);
//        }
//
//        HospitalClaimEO claim = optional.get();
//        claim.setVerifierComments(verifierComments);
//        claim.setVerifierStatus(verifierStatus);
//        claim.setVerifierDocuments(documents);
//        claim.setUpdatedAt(new Date());
//
//        return hospitalClaimRepo.save(claim);
//    }
//
//    @Override
//    public CustomerClaimEO updateCustomerClaim(String claimId, String verifierComments, String verifierStatus, List<VerifierDocument> documents) {
//
//        ObjectId objId;
//        try {
//            objId = new ObjectId(claimId);
//        } catch (IllegalArgumentException e) {
//            throw new RuntimeException("Invalid ObjectId format for claimId: " + claimId);
//        }
//
//        Optional<CustomerClaimEO> optional = customerClaimRepo.findById(objId);
//        if (optional.isEmpty()) {
//            throw new RuntimeException("Customer Claim not found for id: " + claimId);
//        }
//
//        CustomerClaimEO claim = optional.get();
//        claim.setVerifierComments(verifierComments);
//        claim.setVerifierStatus(verifierStatus);
//        claim.setVerifierDocuments(documents);
//        claim.setUpdatedAt(new Date());
//
//        return customerClaimRepo.save(claim);
//    }


package cps.serviceImpl;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.ReactiveMongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mongodb.client.result.UpdateResult;

import cps.entities.HospitalClaim;
import cps.repository.HospitalClaimRepository;
import cps.service.HospitalClaimService;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class HospitalClaimServiceImpl implements HospitalClaimService {

    @Autowired
    private HospitalClaimRepository repo;
    
    @Autowired
	private ReactiveMongoTemplate reactiveMongoTemplate;

    @Override
    public List<HospitalClaim> getAllClaims() {
        return repo.findAll();
    }

    @Override
    public Optional<HospitalClaim> getClaimById(String id) {
        if (!ObjectId.isValid(id)) {
            return Optional.empty();
        }
        return repo.findById(new ObjectId(id));
    }

    @Override
    public HospitalClaim createClaim(HospitalClaim claim) {
        claim.set_id(null); // Let Mongo generate new ObjectId
        return repo.save(claim);
    }

    @Override
    public Mono<UpdateResult> updateClaim(ObjectId id, HospitalClaim claimDetails) {
    	Query query = new Query(Criteria.where("_id").is(id));
		Update update = new Update();

		@SuppressWarnings("unchecked")
		Map<String, Object> map = new ObjectMapper().convertValue(claimDetails, Map.class);
		map.forEach((key, value) -> {
			if (value != null && !key.equals("_id")) {
				update.set(key, value);
			}
		});

		Mono<UpdateResult> result = reactiveMongoTemplate.update(HospitalClaim.class).matching(query).apply(update)
				.upsert();

		return result;
    }

    @Override
    public boolean deleteClaim(String id) {
        if (!ObjectId.isValid(id)) {
            return false;
        }
        if (repo.existsById(new ObjectId(id))) {
            repo.deleteById(new ObjectId(id));
            return true;
        }
        return false;
    }
    
    @Override
    public List<HospitalClaim> getClaimsWhereInsurerIdIsNull() {
        return repo.findByInsurerIdIsNull();
    }
    
    
    @Override
    public Flux<HospitalClaim> getClaimByInsurerId(String id) {
        List<String> excludedStatuses = List.of(
            "PRE_AUTH_INITIATED", 
            "CASH_BASED_ADMISSION", 
            "ADMITTED", 
            "CLAIM_SETTLED"
        );

        Query query = new Query(
            Criteria.where("insurerId").is(id)
                    .and("hospitalStatus").nin(excludedStatuses)
        );
        return reactiveMongoTemplate.find(query, HospitalClaim.class);
    }
    
    @Override
    public Flux<HospitalClaim> getTrackingClaimsByHospitalId(String id) {
        List<String> excludedStatuses = List.of(
            "PRE_AUTH_INITIATED", 
            "CASH_BASED_ADMISSION", 
            "ADMITTED", 
            "CLAIM_SETTLED"
        );

        Query query = new Query(
            Criteria.where("hospitalId").is(id)
                    .and("hospitalStatus").nin(excludedStatuses)
        );
        return reactiveMongoTemplate.find(query, HospitalClaim.class);
    }

    @Override
   	public Flux<HospitalClaim> getPreAuthInitiatedClaims(String hospitalId) {
   		Query query = new Query(Criteria.where("hospitalId").is(hospitalId).and("insurerStatus").is("PRE_AUTH_APPROVED").and("hospitalStatus").is("PRE_AUTH_INITIATED"));
   		return reactiveMongoTemplate.find(query, HospitalClaim.class);
   	}
    
    @Override
   	public Flux<HospitalClaim> getAdmittedCustomersClaims(String hospitalId) {
   		Query query = new Query(Criteria.where("hospitalId").is(hospitalId).and("insurerStatus").is("PRE_AUTH_APPROVED").and("hospitalStatus").is("ADMITTED"));
   		return reactiveMongoTemplate.find(query, HospitalClaim.class);
   	}


}

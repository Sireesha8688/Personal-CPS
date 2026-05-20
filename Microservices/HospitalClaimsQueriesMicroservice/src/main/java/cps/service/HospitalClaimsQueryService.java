package cps.service;

import java.util.List;
import java.util.Optional;

import org.bson.types.ObjectId;

import com.mongodb.client.result.UpdateResult;

import cps.entities.HospitalClaimsQuery;
import reactor.core.publisher.Mono;

public interface HospitalClaimsQueryService {

    List<HospitalClaimsQuery> getAllQueries();

    Optional<HospitalClaimsQuery> getQueryById(String id);

    HospitalClaimsQuery createQuery(HospitalClaimsQuery hospitalClaimsQuery);

    Optional<HospitalClaimsQuery> updateQuery(String id, HospitalClaimsQuery hospitalClaimsQuery);

    boolean deleteQuery(String id);
    
    List<HospitalClaimsQuery> getQueriesByClaimRaisedId(String claimRaisedId);

	public Mono<UpdateResult> updateQueryById(ObjectId id, HospitalClaimsQuery hospitalClaimsQuery);
}

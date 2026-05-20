package cps.services;

import org.bson.types.ObjectId;

import com.mongodb.client.result.UpdateResult;

import cps.entities.CustomerClaimsQueriesEO;
import reactor.core.publisher.Mono;

public interface CustomerClaimsQueriesServices {
	
	public Mono<CustomerClaimsQueriesEO> addNewQuery(CustomerClaimsQueriesEO customerClaimsQueriesEO);
	
	public Mono<UpdateResult> updateQuery(ObjectId id, CustomerClaimsQueriesEO customerClaimsQueriesEO);

	public Mono<CustomerClaimsQueriesEO> getQueryByClaimId(String customerClaimId);

	public Mono<CustomerClaimsQueriesEO> getQueryById(ObjectId id);
	
}

package cps.services;

import org.bson.types.ObjectId;

import cps.entities.CustomerEO;
import reactor.core.publisher.Mono;

public interface CustomerServices {
	
	public Mono<CustomerEO> getCustomerByEmail(String email);
	
	public Mono<CustomerEO> getCustomerById(ObjectId id);

}

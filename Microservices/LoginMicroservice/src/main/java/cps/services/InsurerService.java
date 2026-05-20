package cps.services;

import org.bson.types.ObjectId;

import cps.entities.InsurersEO;
import reactor.core.publisher.Mono;

public interface InsurerService {
	
	public Mono<InsurersEO> getInsurerByEmail(String email);
	
	public Mono<InsurersEO> getInsurerById(ObjectId id);
   
}

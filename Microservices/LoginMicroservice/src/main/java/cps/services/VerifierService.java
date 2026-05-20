package cps.services;

import org.bson.types.ObjectId;

import cps.entities.VerifierEO;
import reactor.core.publisher.Mono;

public interface VerifierService {
   
	public Mono<VerifierEO> getVerifierByEmail(String email);
	
	public Mono<VerifierEO> getVerifierById(ObjectId id);
	
}

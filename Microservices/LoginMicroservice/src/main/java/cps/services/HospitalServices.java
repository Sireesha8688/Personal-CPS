package cps.services;

import org.bson.types.ObjectId;

import cps.entities.HospitalEO;
import reactor.core.publisher.Mono;

public interface HospitalServices {

	public Mono<HospitalEO> getHospitalByEmail(String email);
	
	public Mono<HospitalEO> getHospitalById(ObjectId id);

}

package cps.services;

import org.bson.types.ObjectId;

import cps.entities.AdminsEO;
import reactor.core.publisher.Mono;

public interface AdminService {

	public Mono<AdminsEO> getAdminByEmail(String email);
	
	public Mono<AdminsEO> getAdminById(ObjectId id);
	
}

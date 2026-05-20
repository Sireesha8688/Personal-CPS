package cps.services.impl;

import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.ReactiveMongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import cps.entities.AdminsEO;
import cps.services.AdminService;
import reactor.core.publisher.Mono;

@Service
public class AdminServiceImpl implements AdminService {
	
	@Autowired
	private ReactiveMongoTemplate reactiveMongoTemplate;

	@Override
	public Mono<AdminsEO> getAdminByEmail(String email) {
		Query query = new Query(Criteria.where("email").is(email));
	    return reactiveMongoTemplate.findOne(query,AdminsEO.class);
	}

	@Override
	public Mono<AdminsEO> getAdminById(ObjectId id) {
		Query query = new Query(Criteria.where("_id").is(id));
	    return reactiveMongoTemplate.findOne(query,AdminsEO.class);
	}

}

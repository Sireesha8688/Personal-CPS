package cps.services.impl;

import java.util.List;

import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.ReactiveMongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import cps.entities.PolicyEO;
import cps.services.PolicyServices;
import reactor.core.publisher.Flux;


@Service
public class PolicyServicesImpl implements PolicyServices {

	@Autowired
	private ReactiveMongoTemplate reactiveMongoTemplateRef;

	@Override
	public Flux<PolicyEO> getPoliciesByIds(List<ObjectId> ids) {
		Criteria criteria = Criteria.where("_id").in(ids);
		Query query = Query.query(criteria);

		return reactiveMongoTemplateRef.find(query, PolicyEO.class);
	}

}

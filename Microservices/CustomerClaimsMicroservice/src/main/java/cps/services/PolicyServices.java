package cps.services;

import java.util.List;

import org.bson.types.ObjectId;

import cps.entities.PolicyEO;
import reactor.core.publisher.Flux;

public interface PolicyServices {
	
	public Flux<PolicyEO> getPoliciesByIds(List<ObjectId> ids);

}

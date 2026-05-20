package cps.repository;


import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

import cps.entities.CustomerClaimEO;

public interface CustomerClaimRepository extends MongoRepository<CustomerClaimEO, ObjectId> {
//    List<CustomerClaimEO> findByVerifierAssignedAndVerifierId(Boolean assigned, String verifierId);
}
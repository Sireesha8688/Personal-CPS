package cps.repository;

import cps.entities.VerifierEO;

import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VerifierRepository extends MongoRepository<VerifierEO, ObjectId> {

    // You can add custom queries if needed
}

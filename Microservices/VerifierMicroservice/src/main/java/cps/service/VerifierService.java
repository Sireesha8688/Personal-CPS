package cps.service;

import java.util.List;
import java.util.Optional;

import org.bson.types.ObjectId;
import cps.entities.VerifierEO;
import reactor.core.publisher.Flux;

public interface VerifierService {

    VerifierEO addVerifier(VerifierEO verifier);

    List<VerifierEO> getAllVerifiers();

    Optional<VerifierEO> getVerifierById(ObjectId id);

    VerifierEO updateVerifier(ObjectId id, VerifierEO verifier);

    void deleteVerifier(ObjectId id);
    
    Optional<VerifierEO> updateVerifierAvailability(ObjectId id, boolean available);

	public Flux<VerifierEO> getVerfiersByClaimType(String claimType);

}

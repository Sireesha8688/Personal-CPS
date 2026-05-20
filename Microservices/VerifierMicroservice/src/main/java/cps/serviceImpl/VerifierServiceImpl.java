package cps.serviceImpl;

import java.util.List;
import java.util.Optional;

import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.ReactiveMongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import cps.entities.VerifierEO;
import cps.repository.VerifierRepository;
import cps.service.VerifierService;
import reactor.core.publisher.Flux;

@Service
public class VerifierServiceImpl implements VerifierService {

    @Autowired
    private VerifierRepository verifierRepository;
    
    @Autowired ReactiveMongoTemplate reactiveMongoTemplate;
    
    public Flux<VerifierEO> getVerfiersByClaimType(String claimType) {
        Query query = new Query(Criteria.where("claimTypesAuthorized").is(claimType).and("available").is(true));
        return reactiveMongoTemplate.find(query, VerifierEO.class);
    }


    @Override
    public VerifierEO addVerifier(VerifierEO verifier) {
        return verifierRepository.save(verifier);
    }

    @Override
    public List<VerifierEO> getAllVerifiers() {
        return verifierRepository.findAll();
    }

    @Override
    public Optional<VerifierEO> getVerifierById(ObjectId id) {
        return verifierRepository.findById(id);
    }

    @Override
    public VerifierEO updateVerifier(ObjectId id, VerifierEO verifier) {
        Optional<VerifierEO> existing = verifierRepository.findById(id);
        if (existing.isPresent()) {
            VerifierEO old = existing.get();
            old.setName(verifier.getName());
            old.setEmail(verifier.getEmail());
            old.setPassword(verifier.getPassword());
            old.setAvailable(verifier.isAvailable());
            old.setClaimTypesAuthorized(verifier.getClaimTypesAuthorized());
            return verifierRepository.save(old);
        }
        return null;
    }

    @Override
    public void deleteVerifier(ObjectId id) {
        verifierRepository.deleteById(id);
    }
    
    @Override
    public Optional<VerifierEO> updateVerifierAvailability(ObjectId id, boolean available) {
        Optional<VerifierEO> opt = verifierRepository.findById(id);
        if (opt.isPresent()) {
            VerifierEO verifier = opt.get();
            verifier.setAvailable(available);
            verifierRepository.save(verifier);
            return Optional.of(verifier);
        }
        return Optional.empty();
    }

}

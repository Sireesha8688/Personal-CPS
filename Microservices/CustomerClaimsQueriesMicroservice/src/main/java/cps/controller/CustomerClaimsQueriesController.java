package cps.controller;

import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.mongodb.client.result.UpdateResult;
import cps.entities.CustomerClaimsQueriesEO;
import cps.services.CustomerClaimsQueriesServices;
import reactor.core.publisher.Mono;


@RestController
@RequestMapping("/api/customer")
public class CustomerClaimsQueriesController {
	
	
	@Autowired
	private CustomerClaimsQueriesServices customerClaimsQueriesServicesRef;
	
	
	@GetMapping("/query")
	public Mono<ResponseEntity<CustomerClaimsQueriesEO>> getQueryByClaimId(@RequestParam(value = "ClaimId", required = true) String customerClaimId) {
		return customerClaimsQueriesServicesRef.getQueryByClaimId(customerClaimId)
		        .map(ResponseEntity::ok)
		        .defaultIfEmpty(ResponseEntity.notFound().build());
	}
	
	@GetMapping("/query/{id}")
	public Mono<ResponseEntity<CustomerClaimsQueriesEO>> getQueryById(@PathVariable String id) {
		ObjectId objectId = new ObjectId(id);
		return customerClaimsQueriesServicesRef.getQueryById(objectId)
		        .map(ResponseEntity::ok)
		        .defaultIfEmpty(ResponseEntity.notFound().build());
	}
	
	@PostMapping("/queries")
    public Mono<ResponseEntity<CustomerClaimsQueriesEO>> addNewQuery(@RequestBody CustomerClaimsQueriesEO customerClaimsQueriesEO) {
        return customerClaimsQueriesServicesRef.addNewQuery(customerClaimsQueriesEO)
                .map(savedQuery -> ResponseEntity.ok(savedQuery))
                .defaultIfEmpty(ResponseEntity.badRequest().build());
    }
	
	@PutMapping("/query/{id}")
	public Mono<ResponseEntity<UpdateResult>> updateQuery(@PathVariable String id, @RequestBody CustomerClaimsQueriesEO customerClaimsQueriesEO) {
		ObjectId objectId = new ObjectId(id);
		return customerClaimsQueriesServicesRef.updateQuery(objectId, customerClaimsQueriesEO)
	        .map(ResponseEntity::ok)
	        .defaultIfEmpty(ResponseEntity.notFound().build());
	}

}

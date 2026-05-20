package cps.entities;

import java.util.Date;
import java.util.List;

import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "customerclaimsqueries")
public class CustomerClaimsQueriesEO {

	@Id
	private ObjectId _id;

	private String raisedByInsurerId;

	private String customerClaimId;

	private String queryStatus;

	private List<QueryDetailsEO> query;

	private Date createdAt;

	private Date updatedAt;

	@JsonProperty("_id")
	public String get_id_asString() {
		return _id != null ? _id.toHexString() : null;
	}
}

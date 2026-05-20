package cps.entities;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;
import java.util.List;


@Data
@Document(collection = "hospitalclaims")
public class HospitalClaim {

    @Id
    private ObjectId _id;
    
    private String hospitalId;

    private String customerName;

    private String customerAadharNumber;

    private String customerId;

    private String treatmentOffered;

    private String claimTypeId;

    private Integer estimatedCostToHospital;

    private String hospitalStatus;

    private String insurerId;

    private String insurerStatus;

    private PreAuthorization preAuthorization;

    private TreatmentDetails treatmentDetails;

    private Boolean verifierAssigned;

    private String verifierId;

    private String verifierComments;

    private String verifierStatus;

    private FinalClaimSettlement finalClaimSettlement;

    private String hospitalReRaiseClaimMessage;

    private Date createdAt;

    private Date updatedAt;

    private List<VerifierDocument> verifierDocuments;

    @JsonProperty("_id")
    public String get_id_asString() {
        return (_id != null) ? _id.toHexString() : null;
    }

}

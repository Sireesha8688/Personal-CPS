package cps.entities;

import java.util.Date;

import lombok.Data;


@Data
public class TreatmentDetails {

    private Boolean isAdmitted;

    private Date dateOfAdmission;

    private String admissionNotes;

    private Boolean isDischarged;

    private Date dateOfDischarge;

    private Integer patientPaidNonMedicalExpenses;

    private String hospitalFinalBill;

    private Integer hospitalFinalBillAmount;

    private String dischargeSummaryUrl;
    
}

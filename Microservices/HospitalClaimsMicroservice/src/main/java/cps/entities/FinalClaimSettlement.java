package cps.entities;

import lombok.Data;

@Data
public class FinalClaimSettlement {

    private Integer insurerApprovedAmount;

    private String insurerFinalBill;

    private String insurerMessage;

}

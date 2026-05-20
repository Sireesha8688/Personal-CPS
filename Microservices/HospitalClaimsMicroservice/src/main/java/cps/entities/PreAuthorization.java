package cps.entities;

import java.util.Date;

import lombok.Data;

@Data
public class PreAuthorization {

    private Date responseDateTime;

    private Integer approvedAmount;

    private String insurerComments;

}

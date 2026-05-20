package cps.entities;


import java.util.Date;
import java.util.List;

import lombok.Data;

@Data
public class Query {

	private Integer queryId;

	private String queryText;

	private String queryRequest;

	private Boolean attachmentRequired;

	private Date dateRaised;

	private String queryResponse;

	private List<DocumentDetailEO> attachment;

}

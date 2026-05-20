import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Button,
  Typography,
} from "@mui/material";
import React from "react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import DownloadIcon from "@mui/icons-material/Download"; 

const HospitalClaimRaised = ({ claim }) => {
  const handleOpenDocument = (documentData, fileName) => {
    if (!documentData) {
      console.warn("No document data provided to open.");
      return;
    }

    try {
      if (documentData.startsWith("data:")) {
        const parts = documentData.split(",");
        const mimeTypeMatch = parts[0].match(
          /data:([a-zA-Z0-9]+\/[a-zA-Z0-9\-\.]+);?.*$/
        );

        if (!mimeTypeMatch || !mimeTypeMatch[1]) {
          console.error("Could not extract MIME type from base64 string.");
          window.open(documentData, "_blank");
          return;
        }

        const mimeType = mimeTypeMatch[1];
        const base64Content = parts[1];
        const byteCharacters = atob(base64Content);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: mimeType });
        const blobUrl = URL.createObjectURL(blob);

        window.open(blobUrl, "_blank");
      } else if (
        documentData.startsWith("http://") ||
        documentData.startsWith("https://") ||
        documentData.startsWith("/")
      ) {
        window.open(documentData, "_blank");
      } else {
        console.warn(
          "Unrecognized document data format, attempting direct open:",
          documentData
        );
        window.open(documentData, "_blank");
      }
    } catch (error) {
      console.error("Error processing or opening document:", error);
      window.open(documentData, "_blank");
    }
  };

  const treatmentDetails = claim.treatmentDetails || {};
  const verifierDocuments = claim.verifierDocuments || []; // Ensure verifierDocuments is an array

  // Function to format date strings
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        return "Invalid Date";
      }
      return date.toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch (error) {
      console.error("Error formatting date:", error);
      return "Error Formatting Date";
    }
  };

  return (
    <Accordion sx={{ mt: 2, borderRadius: "8px" }} elevation={2}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography fontWeight="bold">Claim Details</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Typography variant="body2" gutterBottom>
          <strong>Treatment Offered:</strong> {claim.treatmentOffered}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <strong>Estimated Cost:</strong> ₹{claim.estimatedCostToHospital}
        </Typography>
        <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
          Treatment Details
        </Typography>
        <Typography variant="body2" gutterBottom>
          <strong>Admitted:</strong>{" "}
          {treatmentDetails.isAdmitted ? "Yes" : "No"}
        </Typography>
        {treatmentDetails.dateOfAdmission && (
          <Typography variant="body2" gutterBottom>
            <strong>Date of Admission:</strong>{" "}
            {formatDate(treatmentDetails.dateOfAdmission)}
          </Typography>
        )}
        {treatmentDetails.admissionNotes && (
          <Typography variant="body2" gutterBottom>
            <strong>Admission Notes:</strong> {treatmentDetails.admissionNotes}
          </Typography>
        )}
        <Typography variant="body2" gutterBottom>
          <strong>Discharged:</strong>{" "}
          {treatmentDetails.isDischarged ? "Yes" : "No"}
        </Typography>
        {treatmentDetails.dateOfDischarge && (
          <Typography variant="body2" gutterBottom>
            <strong>Date of Discharge:</strong>{" "}
            {formatDate(treatmentDetails.dateOfDischarge)}
          </Typography>
        )}
        {treatmentDetails.patientPaidNonMedicalExpenses !== undefined && (
          <Typography variant="body2" gutterBottom>
            <strong>Patient Paid Non-Medical Expenses:</strong> ₹
            {treatmentDetails.patientPaidNonMedicalExpenses}{" "}
            {/* Corrected property name */}
          </Typography>
        )}
        {treatmentDetails.hospitalFinalBillAmount !== undefined && (
          <Typography variant="body2" gutterBottom>
            <strong>Hospital Final Bill Amount:</strong> ₹
            {treatmentDetails.hospitalFinalBillAmount}
          </Typography>
        )}

        {/* Buttons for Hospital Documents */}
        <Box sx={{ mt: 2 }}>
          {treatmentDetails.hospitalFinalBill && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<DownloadIcon />}
              onClick={() =>
                handleOpenDocument(
                  treatmentDetails.hospitalFinalBill,
                  `Hospital_Final_Bill_${claim.id}.pdf`
                )
              }
              sx={{ mr: 1, mb: 1 }}
            >
              Open Hospital Final Bill
            </Button>
          )}
          {treatmentDetails.dischargeSummaryUrl && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<DownloadIcon />}
              onClick={() =>
                handleOpenDocument(
                  treatmentDetails.dischargeSummaryUrl,
                  `Discharge_Summary_${claim.id}.pdf`
                )
              }
              sx={{ mr: 1, mb: 1 }}
            >
              Open Discharge Summary
            </Button>
          )}
        </Box>

        {/* Verifier Documents Section */}
        {verifierDocuments.length > 0 && (
          <>
            <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
              Verifier Documents
            </Typography>
            <Box sx={{ mt: 1 }}>
              {verifierDocuments.map((doc, index) => (
                <Button
                  key={index} // Using index as key, consider a unique ID if available for better performance
                  variant="outlined"
                  size="small"
                  startIcon={<DownloadIcon />}
                  onClick={() =>
                    handleOpenDocument(
                      doc.fileURL,
                      doc.fileName || `Verifier_Document_${index + 1}.pdf` // Fallback file name
                    )
                  }
                  sx={{ mr: 1, mb: 1 }}
                >
                  Open {doc.fileName || `Document ${index + 1}`}
                </Button>
              ))}
            </Box>
          </>
        )}
      </AccordionDetails>
    </Accordion>
  );
};

export default HospitalClaimRaised;

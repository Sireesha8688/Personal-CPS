import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Button,
  Typography,
  CircularProgress,
  Alert,
  MenuItem,
  Select,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SendIcon from "@mui/icons-material/Send";
import OpenInNewIcon from "@mui/icons-material/OpenInNew"; // Changed from DownloadIcon
import axios from "axios";
import { API_ENDPOINT, endpoints } from "../../../../api/API";

const CustomerAssignedForVerifier = ({ claim }) => {
  const [verifierAccordionExpanded, setVerifierAccordionExpanded] =
    useState(false);

  const [verifiers, setVerifiers] = useState([]);
  const [selectedVerifier, setSelectedVerifier] = useState("");
  const [verifierLoading, setVerifierLoading] = useState(false);
  const [verifierError, setVerifierError] = useState("");
  const [assignSuccess, setAssignSuccess] = useState(false);

  const [assignedVerifierDetails, setAssignedVerifierDetails] = useState(null);

  const handleOpenDocument = (fileUrl, fileName) => {
    try {
      const parts = fileUrl.split(",");
      if (parts.length !== 2) {
        throw new Error("Invalid data URL format.");
      }
      const mimeTypeMatch = parts[0].match(/:(.*?);/);
      const mimeType = mimeTypeMatch
        ? mimeTypeMatch[1]
        : "application/octet-stream";
      const base64Data = parts[1];

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });

      const url = URL.createObjectURL(blob);
      const newWindow = window.open(url, "_blank"); // Open in a new tab
      if (newWindow) {
        newWindow.document.title = fileName; // Set the tab title
      } else {
        alert(
          "Popup blocked! Please allow popups for this site to view documents."
        );
      }
      // No need to revokeObjectURL immediately, the new window takes ownership.
      // It will be cleaned up when the new window closes.
    } catch (error) {
      console.error("Error opening document:", error);
      alert(
        "Failed to open document. The file might be corrupted or not a valid."
      );
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setVerifierLoading(true);
      setVerifierError("");
      setAssignSuccess(false);

      try {
        if (claim.verifierAssigned && claim.verifierId) {
          const verifierResponse = await axios.get(
            `${API_ENDPOINT}/${endpoints.VerifierMicroservice}/${claim.verifierId}`
          );
          setAssignedVerifierDetails({
            ...verifierResponse.data,
            status: claim.verifierStatus,
            comments: claim.verifierComments,
            documents: claim.verifierDocuments || [],
          });
          setVerifierAccordionExpanded(true);
        } else {
          const res = await axios.get(
            `${API_ENDPOINT}/${endpoints.VerifierMicroservice}/verifiers?ClaimType=${claim.claimTypeId}`
          );

          const filtered = res.data.filter((v) => v.body).map((v) => v.body);
          if (res.data) {
            setVerifiers(filtered);
          } else {
            setVerifiers([]);
          }
          setVerifierAccordionExpanded(false);
        }
      } catch (err) {
        console.error("Failed to load verifier data:", err);
        setVerifierError("Failed to load verifier information.");
      } finally {
        setVerifierLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleVerifierAssign = async () => {
    if (!selectedVerifier) {
      setVerifierError("Please select a verifier.");
      return;
    }
    setVerifierLoading(true);
    setVerifierError("");
    try {
      await axios.put(
        `${API_ENDPOINT}/${endpoints.CustomerClaims}/${claim._id}`,
        {
          verifierAssigned: true,
          verifierId: selectedVerifier,
          insurerStatus: "CLAIM_ASSIGNED_FOR_VERIFIER_REVIEW",
        }
      );
      setAssignSuccess(true);
      // Optionally, re-fetch data to update the assigned verifier details immediately
      const verifierResponse = await axios.get(
        `${API_ENDPOINT}/${endpoints.VerifierMicroservice}/${selectedVerifier}`
      );
      setAssignedVerifierDetails({
        ...verifierResponse.data,
        status: claim.verifierStatus,
        comments: claim.verifierComments,
        documents: claim.verifierDocuments || [],
      });
      setVerifierAccordionExpanded(true);
      setVerifiers([]);
    } catch (err) {
      console.error("Failed to assign verifier:", err);
      setVerifierError("Failed to assign verifier. Please try again.");
    } finally {
      setVerifierLoading(false);
    }
  };

  return (
    <Accordion
      expanded={verifierAccordionExpanded}
      onChange={() => setVerifierAccordionExpanded((prev) => !prev)}
      sx={{ mt: 2, borderRadius: "8px" }}
      elevation={2}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography fontWeight="bold">
          {claim.verifierAssigned ? "Verifier Details" : "Assign Verifier"}
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        {verifierLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", my: 2 }}>
            <CircularProgress size={24} />
            <Typography sx={{ ml: 1 }}>Loading...</Typography>
          </Box>
        ) : (
          <>
            {verifierError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {verifierError}
              </Alert>
            )}
            {assignSuccess && (
              <Alert severity="success" sx={{ mb: 2 }}>
                Verifier assigned successfully!
              </Alert>
            )}

            {claim.verifierAssigned && assignedVerifierDetails ? (
              <Box>
                <Typography variant="body1" gutterBottom>
                  <strong>Assigned Verifier:</strong>{" "}
                  {assignedVerifierDetails.name} (
                  {assignedVerifierDetails.email})
                </Typography>
                {assignedVerifierDetails.status && (
                  <Typography variant="body2" gutterBottom>
                    <strong>Verifier Status:</strong>{" "}
                    {assignedVerifierDetails.status}
                  </Typography>
                )}
                {assignedVerifierDetails.comments && (
                  <Typography variant="body2" gutterBottom>
                    <strong>Verifier Comments:</strong>{" "}
                    {assignedVerifierDetails.comments}
                  </Typography>
                )}
                {assignedVerifierDetails.documents &&
                assignedVerifierDetails.documents.length > 0 ? (
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      <strong>Verifier Documents:</strong>
                    </Typography>
                    {assignedVerifierDetails.documents.map((doc, docIndex) => (
                      <Button
                        key={docIndex}
                        variant="outlined"
                        size="small"
                        startIcon={<OpenInNewIcon />}
                        onClick={() =>
                          handleOpenDocument(
                            doc.fileUrl, // Assuming doc is an object with fileUrl and fileName
                            doc.fileName ||
                              `Verifier_Doc_${claim.id}_${docIndex + 1}.pdf`
                          )
                        }
                        sx={{ mr: 1, mb: 1 }}
                      >
                        {doc.fileName || `Open Document ${docIndex + 1}`}
                      </Button>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No verifier documents available.
                  </Typography>
                )}
              </Box>
            ) : (
              <>
                {verifiers.length === 0 ? (
                  <Typography>
                    No available verifiers for this claim type.
                  </Typography>
                ) : (
                  <Select
                    fullWidth
                    value={selectedVerifier}
                    onChange={(e) => setSelectedVerifier(e.target.value)}
                    sx={{ mb: 2 }}
                    displayEmpty
                    disabled={verifierLoading || verifiers.length === 0}
                  >
                    <MenuItem value="" disabled>
                      Select Verifier
                    </MenuItem>
                    {verifiers.map((v) => (
                      <MenuItem key={v._id} value={v._id}>
                        {v.name} ({v.email})
                      </MenuItem>
                    ))}
                  </Select>
                )}
                <Button
                  variant="contained"
                  startIcon={<SendIcon />}
                  onClick={handleVerifierAssign}
                  disabled={
                    verifierLoading ||
                    !selectedVerifier ||
                    verifiers.length === 0 ||
                    assignSuccess
                  }
                  fullWidth
                >
                  {verifierLoading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    "Assign Verifier"
                  )}
                </Button>
              </>
            )}
          </>
        )}
      </AccordionDetails>
    </Accordion>
  );
};

export default CustomerAssignedForVerifier;

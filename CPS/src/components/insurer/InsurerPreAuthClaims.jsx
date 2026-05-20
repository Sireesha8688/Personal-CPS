import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
} from "@mui/material";
import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import { API_ENDPOINT, endpoints } from "../../../api/API";

const InsurerPreAuthClaims = ({ id }) => {
  const [tableOf, setTableOf] = useState("Hospital");
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(false);

  const [insurerComments, setInsurerComments] = useState("");
  const [approvedAmount, setApprovedAmount] = useState("");

  const [approveDialog, setApproveDialog] = useState(false);
  const [denyDialog, setDenyDialog] = useState(false);

  const handleApproveDialogState = () => {
    setApproveDialog((prev) => (prev === false ? true : false));
  };

  const handleDenyDialogState = () => {
    setDenyDialog((prev) => (prev === false ? true : false));
  };

  const fetchCustomerName = useCallback(async (customerId) => {
    if (!customerId || customerId === "null") return "N/A";
    try {
      const res = await axios.get(
        `${API_ENDPOINT}/${endpoints.LoginMicroservice}/Customer/${customerId}`
      );

      return res.data?.name || "Unknown Customer";
    } catch {
      return "Unknown Customer";
    }
  }, []);

  const fetchClaimType = useCallback(async (claimTypeId) => {
    if (!claimTypeId || claimTypeId === "null") return "Not specified";
    try {
      const res = await axios.get(
        `${API_ENDPOINT}/${endpoints.AdminMicroservice}/claimTypes/${claimTypeId}`
      );
      return res.data?.type || "Unknown Claim Type";
    } catch {
      return "Unknown Claim Type";
    }
  }, []);

  const fetchHospitalName = useCallback(async (hospitalId) => {
    if (!hospitalId || hospitalId === "null") return "N/A";
    try {
      const res = await axios.get(
        `${API_ENDPOINT}/${endpoints.LoginMicroservice}/Hospital/${hospitalId}`
      );
      return res.data?.name || "Unknown Hospital";
    } catch {
      return "Unknown Hospital";
    }
  }, []);

  const fetchAllClaims = useCallback(async () => {
    setLoading(true);
    try {
      let allFetchedClaims = [];

      if (tableOf === "Hospital") {
        // Fetch ALL hospital claims
        const res = await axios.get(
          `${API_ENDPOINT}/${endpoints.HospitalClaimsMicroservice}/claims/no-insurer`
        );
        allFetchedClaims = res.data || [];

        const claimsWithDetails = await Promise.all(
          allFetchedClaims.map(async (claim) => {
            const claimTypeName = await fetchClaimType(claim.claimTypeId);
            const hospitalName = await fetchHospitalName(claim.hospitalId);
            return { ...claim, claimTypeName, hospitalName };
          })
        );
        setClaims(claimsWithDetails);
      } else {
        const res = await axios.get(
          `${API_ENDPOINT}/${endpoints.CustomerClaims}?InsurerId=null`
        );
        allFetchedClaims = res.data[0].body !== null ? res.data : [];

        const claimsWithDetails = await Promise.all(
          allFetchedClaims.map(async (claim) => {
            const customerName = await fetchCustomerName(claim.body.customerId);
            const claimTypeName = await fetchClaimType(claim.body.claimTypeId);
            return { ...claim.body, customerName, claimTypeName };
          })
        );
        setClaims(claimsWithDetails);
      }
    } catch (error) {
      console.error("Error fetching claims:", error);
      setClaims([]);
      alert("Failed to load claims. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [tableOf, fetchCustomerName, fetchClaimType, fetchHospitalName]);

  useEffect(() => {
    fetchAllClaims();
  }, [fetchAllClaims]);

  const handleAddInsurer = async (claimId) => {
    try {
      if (tableOf === "Hospital") {
        await axios.put(
          `${API_ENDPOINT}/${endpoints.HospitalClaimsMicroservice}/claims/${claimId}`,
          {
            insurerId: id,
            insurerStatus: "PRE_AUTH_APPROVED",
            preAuthorization: {
              responseDateTime: new Date().toISOString(),
              approvedAmount: approvedAmount,
              insurerComments:
                insurerComments || "Pre-Authorization denied by insurer.",
            },
            updatedAt: new Date().toISOString(),
          }
        );
        fetchAllClaims();
        setApproveDialog(false);
        setDenyDialog(false);
        alert("Pre-Authorization approved successfully!");
      } else {
        await axios.put(
          `${API_ENDPOINT}/${endpoints.CustomerClaims}/${claimId}`,
          {
            insurerId: id,
            insurerStatus: "CLAIM_RAISED",
            updatedAt: new Date().toISOString(),
          }
        );
      }
      fetchAllClaims();
      alert("Claim added for adjudication successfully!");
    } catch (error) {
      console.error("Error assigning insurer:", error);
      alert("Failed to add Claim.");
    }
  };

  const handleDenyPreAuth = async (claimId) => {
    try {
      if (tableOf === "Hospital") {
        await axios.put(
          `${API_ENDPOINT}/${endpoints.HospitalClaimsMicroservice}/claims/${claimId}`,
          {
            insurerId: id,
            insurerStatus: "PRE_AUTH_DENIED",
            preAuthorization: {
              responseDateTime: new Date().toISOString(),
              insurerComments:
                insurerComments || "Pre-Authorization denied by insurer.",
            },
            updatedAt: new Date().toISOString(),
          }
        );
        fetchAllClaims();
        setApproveDialog(false);
        setDenyDialog(false);
        alert("Pre-Authorization denied successfully!");
      } else if (tableOf === "Customer") {
        await axios.put(
          `${API_ENDPOINT}/${endpoints.CustomerClaims}/${claimId}`,
          {
            insurerId: id,
            insurerStatus: "CLAIM_DENIED",
            updatedAt: new Date().toISOString(),
          }
        );
        fetchAllClaims();
        alert("Customer claim denied successfully!");
      }
    } catch (error) {
      console.error("Error denying claim:", error);
      alert("Failed to deny claim.");
    }
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          height: "100vh",
          width: "100%",
          p: 2,
          boxSizing: "border-box",
          overflowY: "auto",
          alignItems: "center",
        }}
      >
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            variant={tableOf === "Hospital" ? "contained" : "outlined"}
            onClick={() => setTableOf("Hospital")}
          >
            Hospitals (Pre-Auth)
          </Button>
          <Button
            variant={tableOf === "Customer" ? "contained" : "outlined"}
            onClick={() => setTableOf("Customer")}
          >
            Customers (Reimbursement)
          </Button>
        </Box>

        <TableContainer component={Paper} sx={{ maxWidth: 1000 }}>
          <Table>
            <TableHead>
              {tableOf === "Hospital" ? (
                <TableRow>
                  <TableCell>Hospital Name</TableCell>
                  <TableCell>Customer Aadhar</TableCell>
                  <TableCell>Customer Name</TableCell>
                  <TableCell>Treatment Offered</TableCell>
                  <TableCell>Estimated Cost</TableCell>
                  <TableCell>Claim Type</TableCell>
                  <TableCell>Date of Claim</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              ) : (
                <TableRow>
                  <TableCell>Customer Name</TableCell>
                  <TableCell>Claim Type</TableCell>
                  <TableCell>Date of Raise</TableCell>
                  <TableCell>Amount Claimed</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              )}
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={tableOf === "Hospital" ? 8 : 5}
                    align="center"
                  >
                    Loading...
                  </TableCell>
                </TableRow>
              ) : claims.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={tableOf === "Hospital" ? 8 : 5}
                    align="center"
                  >
                    No claims found matching the criteria.
                  </TableCell>
                </TableRow>
              ) : (
                claims.map((claim) =>
                  tableOf === "Hospital" ? (
                    <>
                      <TableRow key={claim._id}>
                        <TableCell>{claim.hospitalName}</TableCell>
                        <TableCell>{claim.customerAadharNumber}</TableCell>
                        <TableCell>{claim.customerName}</TableCell>
                        <TableCell>{claim.treatmentOffered}</TableCell>
                        <TableCell>₹{claim.estimatedCostToHospital}</TableCell>
                        <TableCell>{claim.claimTypeName}</TableCell>
                        <TableCell>
                          {new Date(claim.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="contained"
                            size="small"
                            onClick={handleApproveDialogState}
                            sx={{ mr: 1 }}
                          >
                            Approve & Add
                          </Button>
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            onClick={handleDenyDialogState}
                          >
                            Deny
                          </Button>
                        </TableCell>
                      </TableRow>
                      <Dialog
                        open={approveDialog}
                        onClose={handleApproveDialogState}
                      >
                        <DialogTitle>Approve Claim</DialogTitle>
                        <DialogContent>
                          <TextField
                            autoFocus
                            margin="dense"
                            label="Insurer Comments"
                            type="text"
                            fullWidth
                            variant="standard"
                            value={insurerComments}
                            onChange={(e) => setInsurerComments(e.target.value)}
                          />
                          <TextField
                            margin="dense"
                            label="Approved Amount"
                            type="number"
                            fullWidth
                            variant="standard"
                            value={approvedAmount}
                            onChange={(e) => setApprovedAmount(e.target.value)}
                          />
                        </DialogContent>
                        <DialogActions>
                          <Button onClick={handleApproveDialogState}>
                            Cancel
                          </Button>
                          <Button
                            onClick={() => handleAddInsurer(claim._id)}
                            variant="contained"
                          >
                            Submit
                          </Button>
                        </DialogActions>
                      </Dialog>
                      <Dialog open={denyDialog} onClose={handleDenyDialogState}>
                        <DialogTitle>Deny Claim</DialogTitle>
                        <DialogContent>
                          <TextField
                            autoFocus
                            margin="dense"
                            label="Insurer Comments"
                            type="text"
                            fullWidth
                            variant="standard"
                            value={insurerComments}
                            onChange={(e) => setInsurerComments(e.target.value)}
                          />
                        </DialogContent>
                        <DialogActions>
                          <Button onClick={handleDenyDialogState}>
                            Cancel
                          </Button>
                          <Button
                            onClick={() => handleDenyPreAuth(claim._id)}
                            variant="contained"
                          >
                            Submit
                          </Button>
                        </DialogActions>
                      </Dialog>
                    </>
                  ) : (
                    <TableRow key={claim._id}>
                      <TableCell>{claim.customerName}</TableCell>
                      <TableCell>{claim.claimTypeName}</TableCell>
                      <TableCell>
                        {new Date(claim.createdAt).toLocaleDateString()}{" "}
                        {/* Use createdAt for customer claims */}
                      </TableCell>
                      <TableCell>₹{claim.costOfTreatment}</TableCell>{" "}
                      {/* Use costOfTreatment for customer claims */}
                      <TableCell>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleAddInsurer(claim._id)}
                        >
                          Approve & Add
                        </Button>
                        {/* For customer claims, if you want a deny button as well */}
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          onClick={() => handleDenyPreAuth(claim._id)}
                          sx={{ ml: 1 }}
                        >
                          Deny
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                )
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </>
  );
};

export default InsurerPreAuthClaims;

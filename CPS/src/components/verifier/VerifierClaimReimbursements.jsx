import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  MenuItem,
  List,
  ListItem,
  Card,
  CardContent,
  Collapse,
  Tabs,
  Tab,
  InputAdornment,
  useTheme,
  Snackbar,
  Alert
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

const statusStyles = (theme) => ({
  pending: { background: "#FFA726", color: "#222", label: "PENDING" },
  approved: { background: "#43A047", color: "#fff", label: "APPROVED" },
  rejected: { background: "#E53935", color: "#fff", label: "REJECTED" }
});
const statusList = ["pending", "approved", "rejected"];

const normalizeStatus = (status) => {
  if (!status) return "pending";
  if (typeof status === "string") {
    const s = status.toLowerCase();
    return statusList.includes(s) ? s : "pending";
  }
  if (typeof status === "boolean") return status ? "approved" : "pending";
  return "pending";
};

const toStringSafe = (val) => {
  if (val == null) return "";
  if (typeof val === "string") return val;
  if (val instanceof Date) return val.toISOString();
  if (typeof val === "object") {
    if (typeof val.toHexString === "function") return val.toHexString();
    if (val && val.id) return toStringSafe(val.id);
    if (val && val.$oid) return val.$oid;
    try {
      return JSON.stringify(val);
    } catch {
      return "";
    }
  }
  return String(val);
};

// --------- FIXED PDF/IMAGE HANDLER -----------------------
function openBase64File(fileUrl, fileName) {
  let mimeType = "application/octet-stream";
  const lower = fileName ? fileName.toLowerCase() : "";
  if (lower.endsWith(".pdf")) mimeType = "application/pdf";
  else if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) mimeType = "image/jpeg";
  else if (lower.endsWith(".png")) mimeType = "image/png";

  let base64str = "";
  if (fileUrl.startsWith("data:")) {
    const idx = fileUrl.indexOf(",");
    if (idx !== -1) {
      base64str = fileUrl.substring(idx + 1);
    }
  } else {
    base64str = fileUrl;
  }
  base64str = base64str.replace(/\s/g, "");

  try {
    const byteCharacters = atob(base64str);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);
    window.open(blobUrl, "_blank", "noopener");
  } catch (err) {
    alert("Could not display file (invalid or corrupt base64 encoding).");
    console.error("File open error:", err, {fileUrl, fileName});
  }
}

// Only Hospital Reports & Hospital Bills as clickable files
const renderDocuments = (documents) => {
  if (!documents) return null;
  const sections = [
    { label: "Hospital Reports", key: "hospitalReports" },
    { label: "Hospital Bills", key: "hospitalBills" }
  ];
  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle1" gutterBottom>
        Documents
      </Typography>
      {sections.map((section) =>
        documents[section.key] && documents[section.key].length > 0 ? (
          <Box key={section.key} sx={{ mb: 1 }}>
            <Typography variant="subtitle2">{section.label}:</Typography>
            <List dense>
              {documents[section.key].map((doc, idx) => (
                <ListItem key={idx}>
                  <Button
                    variant="text"
                    color="primary"
                    sx={{ textTransform: "none", pl: 0 }}
                    onClick={e => {
                      e.stopPropagation();
                      openBase64File(doc.fileUrl, doc.fileName);
                    }}
                  >
                    {doc.fileName}
                  </Button>
                </ListItem>
              ))}
            </List>
          </Box>
        ) : null
      )}
    </Box>
  );
};

const VerifierClaimReimbursements = ({ id }) => {
  const theme = useTheme();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingClaimId, setSavingClaimId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [expandedMap, setExpandedMap] = useState({});
  const [search, setSearch] = useState("");
  const [localEdits, setLocalEdits] = useState({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success"
  });
  const s = statusStyles(theme);
  const API_BASE_URL = "http://localhost:8989/api/verifier";

  // Fetch claims from backend
  const fetchClaims = async () => {
    try {
      setLoading(true);
      setError("");
      const customerRes = await axios.get(
        `${API_BASE_URL}/assigned-customer-claims/${id}`
      );
      const customerClaims =
        customerRes.data && customerRes.data.length > 0
          ? customerRes.data
              .filter((claim) => claim.body !== null)
              .map((claim) => ({
                ...claim.body,
                id: claim.body._id,
                claimType: "customer",
                verifierComments: claim.body.verifierComments ?? "",
                verifierStatus: normalizeStatus(claim.body.verifierStatus)
              }))
          : [];
      setClaims(customerClaims);
      setLocalEdits({});
      setExpandedMap({});
    } catch (err) {
      setError("Failed to fetch claims. Please try again later.");
      console.error("Error fetching claims:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id) {
      setError("Verifier ID not provided.");
      setLoading(false);
      return;
    }
    fetchClaims();
    // eslint-disable-next-line
  }, [id]);

  // If searching, auto-switch tab
  useEffect(() => {
    if (search) {
      const found = claims.find((c) =>
        String(c.id).toLowerCase().includes(search.toLowerCase())
      );
      if (found && statusFilter !== (found.verifierStatus || "pending")) {
        setStatusFilter(found.verifierStatus || "pending");
      }
    }
    // eslint-disable-next-line
  }, [search, claims, statusFilter]);

  const handleEdit = (claimId, field, value) => {
    setLocalEdits((prev) => ({
      ...prev,
      [claimId]: { ...prev[claimId], [field]: value }
    }));
  };

  // Save, then refetch
  const handleSave = async (claim) => {
    setSavingClaimId(claim.id);
    try {
      const pendingEdit = localEdits[claim.id] || {};
      const endpoint = `${API_BASE_URL}/update-customer-claim/${claim.id}`;

      // Only required backend fields!
      const payload = {
        _id: claim.id,
        customerId: claim.customerId,
        claimTypeId: claim.claimTypeId,
        costOfTreatment: claim.costOfTreatment,
        documents: claim.documents,
        verifierComments: pendingEdit.verifierComments ?? claim.verifierComments,
        verifierStatus: (pendingEdit.verifierStatus ?? claim.verifierStatus).toUpperCase(),
        verifierDocuments: claim.verifierDocuments || []
      };

      await axios.put(endpoint, payload);
      await fetchClaims();
      setSnackbar({
        open: true,
        message: "Claim saved successfully!",
        severity: "success"
      });
    } catch (err) {
      console.error("Error saving claim:", err);
      setSnackbar({
        open: true,
        message: "Failed to save claim updates.",
        severity: "error"
      });
    } finally {
      setSavingClaimId(null);
    }
  };

  const handleExpand = (claimId) => {
    setExpandedMap((prev) => ({ ...prev, [claimId]: !prev[claimId] }));
  };

  // Only search by claim id
  const filteredClaims = claims.filter((claim) =>
    search
      ? String(claim.id).toLowerCase().includes(search.toLowerCase())
      : claim.verifierStatus === statusFilter
  );

  return (
    <Box sx={{ bgcolor: theme.palette.background.default, minHeight: "100vh", py: 4 }}>
      <Box maxWidth="700px" mx="auto">
        {/* Header & Search */}
        <Box
          sx={{
            mb: 3,
            px: { xs: 1, sm: 3 },
            py: 2,
            bgcolor: theme.palette.mode === "dark" ? "#23272f" : "#f8fafc",
            borderRadius: 3,
            boxShadow: 2,
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 2
          }}
        >
          <Typography variant="h5" fontWeight={700}>
            Claims - {s[statusFilter].label}
          </Typography>
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search by Claim ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              minWidth: 240,
              bgcolor: theme.palette.mode === "dark" ? "#2c313a" : "#f1f3f6",
              borderRadius: 1,
              input: { color: theme.palette.text.primary }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
              style: { color: theme.palette.text.primary }
            }}
            InputLabelProps={{
              style: { color: theme.palette.text.primary }
            }}
          />
        </Box>
        {/* Tabs */}
        <Tabs
          value={statusFilter}
          onChange={(e, v) => setStatusFilter(v)}
          indicatorColor="primary"
          textColor="primary"
          sx={{
            mb: 3,
            px: { xs: 1, sm: 3 },
            ".MuiTabs-flexContainer": { justifyContent: { xs: "center", sm: "flex-start" } }
          }}
        >
          {statusList.map((status) => (
            <Tab
              key={status}
              label={
                <Box
                  sx={{
                    px: 2,
                    py: 0.5,
                    borderRadius: 2,
                    bgcolor: s[status].background,
                    color: s[status].color,
                    fontWeight: 700,
                    fontSize: 16
                  }}
                >
                  {s[status].label}
                </Box>
              }
              value={status}
              sx={{ minWidth: 140 }}
            />
          ))}
        </Tabs>
        {/* Claims list */}
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
            <CircularProgress size={60} />
          </Box>
        ) : error ? (
          <Box sx={{ color: theme.palette.error.main, textAlign: "center", mt: 4 }}>
            {error}
          </Box>
        ) : filteredClaims.length === 0 ? (
          <Box sx={{ color: theme.palette.text.primary, textAlign: "center", mt: 4 }}>
            No claims found{search && " for this search"}.
          </Box>
        ) : (
          filteredClaims.map((claim) => {
            const isExpanded = !!expandedMap[claim.id];
            const pendingEdit = localEdits[claim.id] || {};
            return (
              <Card
                key={claim.id}
                sx={{
                  mb: 4,
                  borderRadius: 4,
                  boxShadow: theme.palette.mode === "dark"
                    ? "0 2px 16px 0 rgba(0,0,0,0.32)"
                    : "0 2px 16px 0 rgba(60,72,100,0.08)",
                  width: "100%",
                  bgcolor: theme.palette.mode === "dark" ? "#23272f" : "#fff",
                  color: theme.palette.text.primary,
                  px: { xs: 2, sm: 5 },
                  py: 3,
                  position: "relative",
                  transition: "box-shadow 0.2s",
                  cursor: "pointer"
                }}
                onClick={() => handleExpand(claim.id)}
              >
                <Box
                  sx={{
                    position: "absolute",
                    top: 24,
                    right: 40,
                    zIndex: 1
                  }}
                >
                  <Box
                    sx={{
                      px: 2,
                      py: 0.5,
                      borderRadius: 2,
                      bgcolor:
                        s[pendingEdit.verifierStatus ?? claim.verifierStatus].background,
                      color:
                        s[pendingEdit.verifierStatus ?? claim.verifierStatus].color,
                      fontWeight: 700,
                      fontSize: 16,
                      boxShadow: 1
                    }}
                  >
                    {s[pendingEdit.verifierStatus ?? claim.verifierStatus].label}
                  </Box>
                </Box>
                <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1, pt: 1, pb: 0 }}>
                  <Typography variant="h6" fontWeight={700}>
                    Claim ID: {toStringSafe(claim.id)} (Customer)
                  </Typography>
                  <Typography variant="body1" sx={{ mt: 1 }}>
                    <strong>Customer ID:</strong> {toStringSafe(claim.customerId)}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Claim Type ID:</strong> {toStringSafe(claim.claimTypeId)}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Cost of Treatment:</strong> 
                    {claim.costOfTreatment != null
                      ? `₹${claim.costOfTreatment}`
                      : "-"}
                  </Typography>
                  <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                    <Box sx={{ mt: 2 }}>
                      {renderDocuments(claim.documents || claim)}
                      <Box sx={{ mt: 3 }}>
                        <TextField
                          label="Verifier Comments"
                          multiline
                          rows={3}
                          fullWidth
                          value={pendingEdit.verifierComments ?? claim.verifierComments}
                          onChange={e =>
                            handleEdit(claim.id, "verifierComments", e.target.value)
                          }
                          disabled={savingClaimId === claim.id}
                          sx={{ mb: 2 }}
                          onClick={e => e.stopPropagation()}
                        />
                        <TextField
                          select
                          label="Verifier Status"
                          value={pendingEdit.verifierStatus ?? claim.verifierStatus}
                          onChange={e =>
                            handleEdit(claim.id, "verifierStatus", e.target.value)
                          }
                          disabled={savingClaimId === claim.id}
                          fullWidth
                          sx={{ mb: 2 }}
                          onClick={e => e.stopPropagation()}
                        >
                          {statusList.map((status) => (
                            <MenuItem key={status} value={status}>
                              {s[status].label}
                            </MenuItem>
                          ))}
                        </TextField>
                        <Box sx={{ mt: 3, textAlign: "right" }}>
                          <Button
                            variant="contained"
                            color="primary"
                            onClick={e => {
                              e.stopPropagation();
                              handleSave(claim);
                            }}
                            disabled={savingClaimId === claim.id}
                          >
                            {savingClaimId === claim.id ? (
                              <CircularProgress size={24} color="inherit" />
                            ) : (
                              "Save Changes"
                            )}
                          </Button>
                        </Box>
                      </Box>
                    </Box>
                  </Collapse>
                </CardContent>
              </Card>
            );
          })
        )}
      </Box>
      {/* Snackbar for feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default VerifierClaimReimbursements;

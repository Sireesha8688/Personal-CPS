import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";

const InsurerRemarksDialog = ({ handlePreAuthDetails, claimId }) => {
  const [insurerComments, setInsurerComments] = useState("");
  const [approvedAmount, setApprovedAmount] = useState("");

  const handleSubmit = () => {
    onSubmit({
      insurerComments: insurerComments.trim() || "Approved by insurer.",
      approvedAmount: approvedAmount ? Number(approvedAmount) : null,
    });
    onClose();
  };
  return (
    <Dialog
      open={approveDialogOpen}
      onClose={() => setApproveDialogOpen(false)}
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
        <Button onClick={() => setApproveDialogOpen(false)}>Cancel</Button>
        <Button
          onClick={() => handlePreAuthDetails(claimId)}
          variant="contained"
        >
          Submit
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default InsurerRemarksDialog;
